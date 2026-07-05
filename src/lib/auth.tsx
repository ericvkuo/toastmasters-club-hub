import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSeedMode } from '@/lib/supabase'
import type { Role } from '@/lib/types'

interface Profile {
  id: string
  role: Role
  club_id: string | null
  person_id: string | null
}

interface AuthValue {
  /** True until the initial session check resolves. */
  loading: boolean
  /** Auth disabled (no Supabase configured / seed preview mode). */
  authEnabled: boolean
  session: Session | null
  profile: Profile | null
  /** 'guest' when logged out; otherwise the profile role. */
  role: Role
  email: string | null
  signInWithEmail: (email: string) => Promise<{ error: string | null }>
  signInWithGoogle: () => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  const authEnabled = !isSeedMode && supabase !== null

  async function loadProfile(userId: string) {
    if (!supabase) return
    const { data } = await supabase
      .from('profiles')
      .select('id, role, club_id, person_id')
      .eq('id', userId)
      .maybeSingle()
    setProfile((data as Profile) ?? null)
  }

  useEffect(() => {
    if (!authEnabled || !supabase) {
      setLoading(false)
      return
    }
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setSession(data.session)
      if (data.session?.user) await loadProfile(data.session.user.id)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, sess) => {
      setSession(sess)
      if (sess?.user) await loadProfile(sess.user.id)
      else setProfile(null)
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authEnabled])

  const value = useMemo<AuthValue>(() => {
    const role: Role = session ? profile?.role ?? 'member' : 'guest'
    return {
      loading,
      authEnabled,
      session,
      profile,
      role,
      email: session?.user?.email ?? null,
      async signInWithEmail(email: string) {
        if (!supabase) return { error: 'Auth is not configured.' }
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin + '/agenda' },
        })
        return { error: error?.message ?? null }
      },
      async signInWithGoogle() {
        if (!supabase) return { error: 'Auth is not configured.' }
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin + '/agenda' },
        })
        return { error: error?.message ?? null }
      },
      async signOut() {
        if (!supabase) return
        await supabase.auth.signOut()
        setProfile(null)
      },
      async refreshProfile() {
        if (session?.user) await loadProfile(session.user.id)
      },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, authEnabled, session, profile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
