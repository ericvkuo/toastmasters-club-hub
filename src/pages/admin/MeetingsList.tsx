import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listMeetings } from '@/data/api'
import { createMeeting, deleteById } from '@/data/admin'
import { useAsync } from '@/lib/useAsync'

export default function MeetingsList() {
  const meetings = useAsync(() => listMeetings(), [])
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function add() {
    setBusy(true)
    try {
      const nextNo = Math.max(0, ...(meetings.data ?? []).map((m) => m.meeting_no)) + 1
      const m = await createMeeting({ meeting_no: nextNo })
      navigate(`/admin/meetings/${m.id}`)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string, no: number) {
    if (!confirm(`Delete meeting #${no} and all its rows?`)) return
    await deleteById('meetings', id)
    meetings.reload()
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <p className="text-sm text-brand-muted">
          New meetings start pre-filled with the program template from config.
        </p>
        <button
          onClick={add}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50"
        >
          + New meeting
        </button>
      </div>
      {meetings.loading && (
        <p className="py-12 text-center text-sm text-brand-muted">Loading…</p>
      )}
      <div className="space-y-3">
        {(meetings.data ?? [])
          .slice()
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-3 rounded-xl border border-brand-ink/10 bg-brand-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="font-semibold text-brand-ink">
                  #{m.meeting_no} · {m.date}
                </div>
                <div className="text-sm text-brand-muted">{m.theme || '(no theme)'}</div>
              </div>
              <div className="flex gap-2 sm:justify-end">
                <Link
                  to={`/admin/meetings/${m.id}`}
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand/5"
                >
                  Edit
                </Link>
                <button
                  onClick={() => remove(m.id, m.meeting_no)}
                  className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
