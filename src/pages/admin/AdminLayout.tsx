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
      <h1 className="font-heading font-bold text-2xl text-brand mb-4">Officer Admin</h1>
      <div className="flex flex-wrap gap-1 border-b mb-6">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium rounded-t-md -mb-px border-b-2 ${
                isActive
                  ? 'border-brand text-brand'
                  : 'border-transparent text-gray-500 hover:text-brand'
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
