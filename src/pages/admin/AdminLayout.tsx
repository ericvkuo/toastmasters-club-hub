import { NavLink, Outlet } from 'react-router-dom'
import { PageContainer } from '@/components/Page'

const TABS = [
  { to: '/admin', end: true, label: 'Overview' },
  { to: '/admin/planning', label: 'Planning Grid' },
  { to: '/admin/meetings', label: 'Meetings' },
  { to: '/admin/roster', label: 'Roster' },
  { to: '/admin/club', label: 'Club Settings' },
]

export default function AdminLayout() {
  return (
    <PageContainer>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-accent">Admin</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-brand">
          Officer Admin
        </h1>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-brand-ink/10 mb-6">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `whitespace-nowrap px-3.5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? 'border-brand-accent text-brand'
                  : 'border-transparent text-brand-ink/60 hover:text-brand'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>
      <Outlet />
    </PageContainer>
  )
}
