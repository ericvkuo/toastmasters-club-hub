import { Link } from 'react-router-dom'

const CARDS = [
  {
    to: '/admin/planning',
    title: 'Multi-week Planning Grid',
    body: 'Fill role-takers across all upcoming meetings at a glance — the spreadsheet view officers know.',
  },
  {
    to: '/admin/meetings',
    title: 'Meetings & Agenda Builder',
    body: 'Create meetings and build each program: add/remove/reorder rows, speeches, awards, featured block.',
  },
  {
    to: '/admin/roster',
    title: 'Member Roster',
    body: 'Add and edit people, upload headshots. The roster powers the Members page and role pick-lists.',
  },
  {
    to: '/admin/club',
    title: 'Club Settings',
    body: 'Officer team, time-control rules, social links/QRs, upcoming events, logo & poster uploads.',
  },
]

export default function AdminHome() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CARDS.map((c) => (
        <Link
          key={c.to}
          to={c.to}
          className="block bg-white rounded-lg shadow-sm border p-5 hover:border-brand transition-colors"
        >
          <h2 className="font-heading font-bold text-brand">{c.title}</h2>
          <p className="mt-1 text-sm text-gray-600">{c.body}</p>
        </Link>
      ))}
    </div>
  )
}
