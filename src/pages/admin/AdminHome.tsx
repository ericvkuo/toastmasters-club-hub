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
          className="group rounded-xl border border-brand-ink/10 bg-brand-surface p-5 shadow-sm transition hover:shadow-md hover:border-brand/30 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-semibold text-brand-ink">{c.title}</h2>
            <span
              aria-hidden="true"
              className="text-brand transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </div>
          <p className="mt-1.5 text-sm text-brand-muted">{c.body}</p>
        </Link>
      ))}
    </div>
  )
}
