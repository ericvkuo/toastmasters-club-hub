import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '@/lib/auth'
import type { Role } from '@/lib/types'
import { PageContainer } from '@/components/Page'

const RANK: Record<Role, number> = { guest: 0, member: 1, officer: 2 }

/**
 * Gate a route by minimum role. Mirrors the RLS policies (UI guard only — the
 * real enforcement is in Postgres). Redirects guests to /login.
 */
export default function ProtectedRoute({
  minRole,
  children,
}: {
  minRole: Role
  children: ReactNode
}) {
  const { loading, role, authEnabled, session } = useAuth()
  const location = useLocation()

  if (!authEnabled) {
    return (
      <PageContainer>
        <div className="mx-auto max-w-md py-16 text-center">
          <h1 className="font-heading text-xl font-bold tracking-tight text-brand-ink">Sign-in unavailable</h1>
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
            This is a preview build with no backend configured, so member and
            officer areas are disabled. Configure Supabase to enable them.
          </div>
        </div>
      </PageContainer>
    )
  }

  if (loading) {
    return (
      <PageContainer>
        <p className="py-12 text-center text-sm text-brand-muted">Loading…</p>
      </PageContainer>
    )
  }

  if (RANK[role] < RANK[minRole]) {
    // Not logged in at all → send to sign-in.
    if (!session) {
      return <Navigate to="/login" state={{ from: location.pathname }} replace />
    }
    // Logged in but not a recognized member → email isn't on the roster.
    if (role === 'guest') {
      return (
        <PageContainer>
          <div className="mx-auto max-w-md py-16 text-center">
            <h1 className="font-heading text-xl font-bold tracking-tight text-brand-ink">
              Not a club member yet
            </h1>
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
              You're signed in, but this email isn't on the club member roster, so
              member pages aren't available. Ask a club officer to add your email.
            </div>
          </div>
        </PageContainer>
      )
    }
    // Logged-in member trying to reach an officer-only page.
    return (
      <PageContainer>
        <div className="mx-auto max-w-md py-16 text-center">
          <h1 className="font-heading text-xl font-bold tracking-tight text-brand-ink">Not authorized</h1>
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            You need {minRole} access to view this page.
          </div>
        </div>
      </PageContainer>
    )
  }

  return <>{children}</>
}
