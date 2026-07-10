import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { useLocale } from '@/lib/i18n'
import { club, pickLocale } from '@/lib/config'
import { PageContainer } from '@/components/Page'
import Logo from '@/components/Logo'

export default function Login() {
  const { locale } = useLocale()
  const { authEnabled, session, signInWithEmail, signInWithGoogle } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/agenda'

  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to={from} replace />

  if (!authEnabled) {
    return (
      <PageContainer>
        <div className="max-w-md mx-auto text-center py-12">
          <h1 className="font-heading font-bold text-2xl text-brand">Sign-in unavailable</h1>
          <p className="mt-2 text-brand-muted">
            This preview build has no backend configured. Configure Supabase
            (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY) to enable sign-in.
          </p>
        </div>
      </PageContainer>
    )
  }

  async function onEmail(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await signInWithEmail(email)
    setBusy(false)
    if (error) setError(error)
    else setSent(true)
  }

  async function onGoogle() {
    setBusy(true)
    setError(null)
    const { error } = await signInWithGoogle()
    if (error) {
      setError(error)
      setBusy(false)
    }
    // On success the browser redirects to Google.
  }

  return (
    <PageContainer>
      <div className="max-w-md mx-auto mt-6 rounded-xl border border-brand-ink/10 bg-brand-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-16 w-16 mb-3" />
          <h1 className="font-heading font-bold text-xl text-brand">
            {pickLocale(locale, 'Member Sign In', '會員登入')}
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            {pickLocale(locale, 'Choose how to sign in.', '選擇登入方式。')}
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {sent ? (
          <div className="mt-6 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-center text-sm text-green-700">
            {pickLocale(
              locale,
              `We sent a sign-in link to ${email}. Check your inbox.`,
              `我們已寄出登入連結至 ${email}，請查收信箱。`,
            )}
          </div>
        ) : (
          <>
            {club.auth.googleSignIn && (
              <>
                <button
                  onClick={onGoogle}
                  disabled={busy}
                  className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-4 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand/5 disabled:opacity-50"
                >
                  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
                    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.6 2.4 30.1 0 24 0 14.6 0 6.4 5.4 2.5 13.2l7.9 6.1C12.2 13.2 17.6 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 6.9l7.1 5.5c4.1-3.8 6.2-9.4 6.2-16z"/>
                    <path fill="#FBBC05" d="M10.4 28.3c-.5-1.4-.8-2.9-.8-4.3s.3-3 .8-4.3l-7.9-6.1C.9 16.7 0 20.2 0 24s.9 7.3 2.5 10.4l7.9-6.1z"/>
                    <path fill="#34A853" d="M24 48c6.1 0 11.2-2 14.9-5.4l-7.1-5.5c-2 1.4-4.6 2.2-7.8 2.2-6.4 0-11.8-3.7-13.6-9l-7.9 6.1C6.4 42.6 14.6 48 24 48z"/>
                  </svg>
                  {pickLocale(locale, 'Continue with Google', '使用 Google 登入')}
                </button>

                <div className="my-5 flex items-center gap-3 text-xs text-brand-muted">
                  <span className="h-px flex-1 bg-brand-ink/10" />
                  {pickLocale(locale, 'or', '或')}
                  <span className="h-px flex-1 bg-brand-ink/10" />
                </div>
              </>
            )}

            <form onSubmit={onEmail} className={`space-y-3 ${club.auth.googleSignIn ? '' : 'mt-6'}`}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={pickLocale(locale, 'you@example.com', 'you@example.com')}
                className="w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50"
              >
                {pickLocale(locale, 'Email me a magic link', '寄送登入連結')}
              </button>
            </form>
          </>
        )}
      </div>
    </PageContainer>
  )
}
