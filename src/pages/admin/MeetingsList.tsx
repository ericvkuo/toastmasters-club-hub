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
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600">
          New meetings start pre-filled with the program template from config.
        </p>
        <button
          onClick={add}
          disabled={busy}
          className="bg-brand text-white text-sm rounded px-3 py-1.5 disabled:opacity-50"
        >
          + New meeting
        </button>
      </div>
      {meetings.loading && <p className="text-gray-500">Loading…</p>}
      <div className="space-y-2">
        {(meetings.data ?? [])
          .slice()
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((m) => (
            <div
              key={m.id}
              className="bg-white border rounded-lg p-4 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-semibold text-brand">
                  #{m.meeting_no} · {m.date}
                </div>
                <div className="text-sm text-gray-500">{m.theme || '(no theme)'}</div>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/admin/meetings/${m.id}`}
                  className="bg-brand text-white text-sm rounded px-3 py-1.5"
                >
                  Edit
                </Link>
                <button
                  onClick={() => remove(m.id, m.meeting_no)}
                  className="border border-red-300 text-red-600 text-sm rounded px-3 py-1.5 hover:bg-red-50"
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
