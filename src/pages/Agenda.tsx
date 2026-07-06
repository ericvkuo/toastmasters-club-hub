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
    <div className="min-h-full bg-surface-muted print:bg-white">
      {/* Toolbar — hidden on print */}
      <div className="mx-auto max-w-[820px] px-4 pt-4 sm:pt-6" data-print-hide>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-ink/10 bg-brand-surface p-4 shadow-sm sm:p-5">
          {meetingsState.data && meetingsState.data.length > 0 && (
            <label className="flex items-center gap-2 text-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
                Meeting
              </span>
              <select
                className="w-auto rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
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
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50"
          >
            Print / Save PDF
          </button>
          <button
            onClick={() => agendaState.reload()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-4 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand/5 disabled:opacity-50"
          >
            Refresh
          </button>
          {isSeedMode && (
            <span className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
              Preview mode — showing sample seed data (no Supabase configured)
            </span>
          )}
        </div>
      </div>

      <div className="py-6 sm:py-10 print:py-0">
        {agendaState.loading && (
          <p className="py-12 text-center text-brand-muted">Loading agenda…</p>
        )}
        {agendaState.error && (
          <p className="py-12 text-center text-red-700">
            Could not load agenda: {agendaState.error.message}
          </p>
        )}
        {agendaState.data ? (
          <div className="agenda-screen-scale mx-auto max-w-[820px] shadow-xl ring-1 ring-black/10 print:shadow-none print:ring-0">
            <AgendaRenderer data={agendaState.data.data} />
          </div>
        ) : (
          !agendaState.loading &&
          !agendaState.error && (
            <p className="py-12 text-center text-brand-muted">No meetings yet.</p>
          )
        )}
      </div>
    </div>
  )
}
