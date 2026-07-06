import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { useLocale } from '@/lib/i18n'
import { pickLocale, roleByKey } from '@/lib/config'
import { useAsync } from '@/lib/useAsync'
import {
  getMyAssignments,
  getThemeResponses,
  submitThemeResponse,
  listMeetings,
} from '@/data/api'
import { PageContainer, PageTitle } from '@/components/Page'

export default function Member() {
  const { locale } = useLocale()
  const { profile, session } = useAuth()
  const personId = profile?.person_id ?? null

  const meetings = useAsync(() => listMeetings(), [])
  const assignments = useAsync(
    () => (personId ? getMyAssignments(personId) : Promise.resolve([])),
    [personId],
  )

  // Pick the upcoming meeting for the theme-response form.
  const todayIso = new Date().toISOString().slice(0, 10)
  const upcoming =
    (meetings.data ?? []).find((m) => m.date >= todayIso) ??
    (meetings.data ?? [])[meetings.data ? meetings.data.length - 1 : 0]

  const responses = useAsync(
    () => (upcoming ? getThemeResponses(upcoming.id) : Promise.resolve([])),
    [upcoming?.id],
  )

  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!upcoming || !session) return
    setBusy(true)
    setMsg(null)
    try {
      await submitThemeResponse({
        meetingId: upcoming.id,
        authorId: session.user.id,
        personId,
        text,
      })
      setText('')
      setMsg(pickLocale(locale, 'Response submitted!', '已送出回覆！'))
      responses.reload()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageContainer>
      <PageTitle
        title={pickLocale(locale, 'My Dashboard', '我的後台')}
        subtitle={pickLocale(locale, 'Your assignments and meeting responses.', '你的職務與例會回覆。')}
      />

      {/* My assignments */}
      <section className="rounded-xl border border-brand-ink/10 bg-brand-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-heading text-xl font-bold tracking-tight text-brand-ink">
          {pickLocale(locale, 'My Upcoming Assignments', '我的近期職務')}
        </h2>
        {!personId && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
            {pickLocale(
              locale,
              'Your account is not yet linked to a roster profile. Ask an officer to link you so your assignments appear here.',
              '你的帳號尚未連結到名冊，請洽幹部協助連結。',
            )}
          </p>
        )}
        {assignments.loading && <p className="mt-3 text-sm text-brand-muted">Loading…</p>}
        {personId && !assignments.loading && (assignments.data?.length ?? 0) === 0 && (
          <p className="py-12 text-center text-sm text-brand-muted">
            {pickLocale(locale, 'No assignments yet.', '目前沒有職務。')}
          </p>
        )}
        <ul className="mt-4 divide-y divide-brand-ink/5">
          {(assignments.data ?? [])
            .slice()
            .sort((a, b) => a.meeting_date.localeCompare(b.meeting_date))
            .map((a) => {
              const role = roleByKey(a.role_key)
              const roleLabel = role
                ? pickLocale(locale, role.labelEn, role.labelZh)
                : a.program_label ?? a.role_key
              return (
                <li key={a.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <div className="font-medium text-brand-ink">{roleLabel}</div>
                    {a.program_label && (
                      <div className="text-sm text-brand-muted">{a.program_label}</div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 text-right text-sm whitespace-nowrap">
                    <span className="text-xs font-semibold text-brand-muted">#{a.meeting_no}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                      {a.meeting_date}
                    </span>
                  </div>
                </li>
              )
            })}
        </ul>
      </section>

      {/* Theme response */}
      {upcoming && (
        <section className="mt-8 rounded-xl border border-brand-ink/10 bg-brand-surface p-5 shadow-sm sm:p-6">
          <h2 className="font-heading text-xl font-bold tracking-tight text-brand-ink">
            {pickLocale(locale, 'Respond to the Question', '回覆本次問題')}
          </h2>
          <div className="mt-1 text-sm text-brand-muted">
            #{upcoming.meeting_no} · {upcoming.date}
            {upcoming.theme ? ` · ${upcoming.theme}` : ''}
          </div>
          {upcoming.question && (
            <p className="mt-3 font-medium text-brand-ink">{upcoming.question}</p>
          )}
          <form onSubmit={onSubmit} className="mt-3 space-y-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={4}
              className="w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              placeholder={pickLocale(locale, 'Your response…', '你的回覆…')}
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50"
              >
                {pickLocale(locale, 'Submit', '送出')}
              </button>
              {msg && <span className="text-sm text-brand-muted">{msg}</span>}
            </div>
          </form>

          {(responses.data?.length ?? 0) > 0 && (
            <div className="mt-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-muted">
                {pickLocale(locale, 'Responses', '大家的回覆')}
              </h3>
              <ul className="space-y-2">
                {(responses.data ?? []).map((r: any) => (
                  <li key={r.id} className="rounded-lg bg-surface-muted px-3 py-2 text-sm text-brand-ink">
                    {r.response_text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </PageContainer>
  )
}
