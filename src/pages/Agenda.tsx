import { useState } from 'react'
import { getAgenda, listMeetings } from '@/data/api'
import { useAsync } from '@/lib/useAsync'
import { useLocale } from '@/lib/i18n'
import { isSeedMode } from '@/lib/supabase'
import AgendaRenderer from '@/components/AgendaRenderer'

export default function Agenda() {
  const { locale } = useLocale()
  const [meetingId, setMeetingId] = useState<string | undefined>(undefined)

  const meetingsState = useAsync(() => listMeetings(), [])
  const agendaState = useAsync(() => getAgenda(meetingId, locale), [meetingId, locale])

  return (
    <div className="bg-gray-100 min-h-full">
      {/* Controls — hidden on print */}
      <div
        className="mx-auto max-w-[820px] px-4 pt-4 flex flex-wrap items-center gap-3"
        data-print-hide
      >
        {meetingsState.data && meetingsState.data.length > 0 && (
          <label className="text-sm flex items-center gap-2">
            <span className="text-gray-600">Meeting</span>
            <select
              className="border rounded px-2 py-1 bg-white"
              value={meetingId ?? ''}
              onChange={(e) => setMeetingId(e.target.value || undefined)}
            >
              <option value="">Default (upcoming)</option>
              {meetingsState.data.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.meeting_no} · {m.date}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          onClick={() => window.print()}
          className="px-3 py-1.5 rounded bg-brand text-white text-sm font-medium hover:opacity-90"
        >
          Print / Save PDF
        </button>
        <button
          onClick={() => agendaState.reload()}
          className="px-3 py-1.5 rounded border border-brand text-brand text-sm font-medium hover:bg-brand/5"
        >
          Refresh
        </button>
        {isSeedMode && (
          <span className="text-xs text-amber-700 bg-amber-100 px-2 py-1 rounded">
            Preview mode — showing sample seed data (no Supabase configured)
          </span>
        )}
      </div>

      <div className="py-4">
        {agendaState.loading && (
          <p className="text-center text-gray-500 py-12">Loading agenda…</p>
        )}
        {agendaState.error && (
          <p className="text-center text-red-600 py-12">
            Could not load agenda: {agendaState.error.message}
          </p>
        )}
        {agendaState.data ? (
          <AgendaRenderer data={agendaState.data.data} />
        ) : (
          !agendaState.loading &&
          !agendaState.error && (
            <p className="text-center text-gray-500 py-12">No meetings yet.</p>
          )
        )}
      </div>
    </div>
  )
}
