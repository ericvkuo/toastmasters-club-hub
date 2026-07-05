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
      <section className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="font-heading font-bold text-lg text-brand">
          {pickLocale(locale, 'My Upcoming Assignments', '我的近期職務')}
        </h2>
        {!personId && (
          <p className="mt-3 text-sm text-amber-700">
            {pickLocale(
              locale,
              'Your account is not yet linked to a roster profile. Ask an officer to link you so your assignments appear here.',
              '你的帳號尚未連結到名冊，請洽幹部協助連結。',
            )}
          </p>
        )}
        {assignments.loading && <p className="mt-3 text-gray-500">Loading…</p>}
        {personId && !assignments.loading && (assignments.data?.length ?? 0) === 0 && (
          <p className="mt-3 text-gray-500">
            {pickLocale(locale, 'No assignments yet.', '目前沒有職務。')}
          </p>
        )}
        <ul className="mt-3 divide-y">
          {(assignments.data ?? [])
            .slice()
            .sort((a, b) => a.meeting_date.localeCompare(b.meeting_date))
            .map((a) => {
              const role = roleByKey(a.role_key)
              const roleLabel = role
                ? pickLocale(locale, role.labelEn, role.labelZh)
                : a.program_label ?? a.role_key
              return (
                <li key={a.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium">{roleLabel}</div>
                    {a.program_label && (
                      <div className="text-sm text-gray-500">{a.program_label}</div>
                    )}
                  </div>
                  <div className="text-right text-sm whitespace-nowrap">
                    <div className="font-semibold text-brand">#{a.meeting_no}</div>
                    <div className="text-gray-500">{a.meeting_date}</div>
                  </div>
                </li>
              )
            })}
        </ul>
      </section>

      {/* Theme response */}
      {upcoming && (
        <section className="bg-white rounded-lg shadow-sm border p-6 mt-6">
          <h2 className="font-heading font-bold text-lg text-brand">
            {pickLocale(locale, 'Respond to the Question', '回覆本次問題')}
          </h2>
          <div className="mt-1 text-sm text-gray-500">
            #{upcoming.meeting_no} · {upcoming.date}
            {upcoming.theme ? ` · ${upcoming.theme}` : ''}
          </div>
          {upcoming.question && (
            <p className="mt-3 font-medium">{upcoming.question}</p>
          )}
          <form onSubmit={onSubmit} className="mt-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={4}
              className="w-full border rounded-md px-3 py-2"
              placeholder={pickLocale(locale, 'Your response…', '你的回覆…')}
            />
            <div className="mt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={busy}
                className="bg-brand text-white rounded-md px-4 py-2 font-medium hover:opacity-90 disabled:opacity-50"
              >
                {pickLocale(locale, 'Submit', '送出')}
              </button>
              {msg && <span className="text-sm text-gray-600">{msg}</span>}
            </div>
          </form>

          {(responses.data?.length ?? 0) > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">
                {pickLocale(locale, 'Responses', '大家的回覆')}
              </h3>
              <ul className="space-y-2">
                {(responses.data ?? []).map((r: any) => (
                  <li key={r.id} className="text-sm bg-gray-50 rounded px-3 py-2">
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
