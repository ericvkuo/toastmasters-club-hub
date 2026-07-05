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
  const { loading, role, authEnabled } = useAuth()
  const location = useLocation()

  if (!authEnabled) {
    return (
      <PageContainer>
        <div className="text-center py-16">
          <h1 className="font-heading font-bold text-2xl text-brand">Sign-in unavailable</h1>
          <p className="mt-2 text-gray-600">
            This is a preview build with no backend configured, so member and
            officer areas are disabled. Configure Supabase to enable them.
          </p>
        </div>
      </PageContainer>
    )
  }

  if (loading) {
    return <PageContainer><p className="text-gray-500 py-12 text-center">Loading…</p></PageContainer>
  }

  if (RANK[role] < RANK[minRole]) {
    if (role === 'guest') {
      return <Navigate to="/login" state={{ from: location.pathname }} replace />
    }
    return (
      <PageContainer>
        <div className="text-center py-16">
          <h1 className="font-heading font-bold text-2xl text-brand">Not authorized</h1>
          <p className="mt-2 text-gray-600">
            You need {minRole} access to view this page.
          </p>
        </div>
      </PageContainer>
    )
  }

  return <>{children}</>
}
