import { Link } from 'react-router-dom'
import { club, pickLocale } from '@/lib/config'
import { useLocale } from '@/lib/i18n'
import { getAgenda, getUpcoming } from '@/data/api'
import { useAsync } from '@/lib/useAsync'
import { PageContainer } from '@/components/Page'
import Logo from '@/components/Logo'

export default function Landing() {
  const { locale } = useLocale()
  const agenda = useAsync(() => getAgenda(undefined, locale), [locale])
  const upcoming = useAsync(() => getUpcoming(), [])

  const next = agenda.data
  const venue = pickLocale(locale, club.meeting.venueEn, club.meeting.venueZh)
  const pattern = pickLocale(locale, club.meeting.patternEn, club.meeting.patternZh)
  const admission = pickLocale(locale, club.meeting.admissionEn, club.meeting.admissionZh)

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand/10 via-brand/[0.04] to-transparent">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20 flex flex-col items-center text-center">
          <Logo className="h-20 w-20 mb-6" />
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-accent">
            Club No. {club.identity.clubNo} · {club.identity.sinceLabel}
          </p>
          {club.identity.nameZh && (
            <h1 className="mt-3 font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-brand">
              {club.identity.nameZh}
            </h1>
          )}
          <h2 className="font-heading font-semibold text-lg sm:text-xl text-brand-ink/70 mt-2">
            {club.identity.nameEn}
          </h2>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link
              to="/agenda"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90"
            >
              {pickLocale(locale, 'View Agenda', '查看議程')}
            </Link>
            <Link
              to="/join"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-5 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand/5"
            >
              {pickLocale(locale, club.ui.joinCtaEn, club.ui.joinCtaZh)}
            </Link>
          </div>
        </div>
      </section>

      <PageContainer>
        {/* Next meeting card */}
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          <div className="md:col-span-2 rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6">
            <h3 className="font-heading text-base font-semibold text-brand-ink">
              {pickLocale(locale, 'Next Meeting', '下次例會')}
            </h3>
            {agenda.loading ? (
              <p className="text-brand-muted mt-3">Loading…</p>
            ) : next ? (
              <div className="mt-3 space-y-2">
                <div className="text-3xl font-heading font-extrabold text-brand">
                  {next.meeting.date}
                </div>
                {next.data.infoBar.theme && (
                  <p className="text-sm text-brand-ink">
                    <span className="font-semibold text-brand">
                      {pickLocale(locale, 'Theme', '主題')}:{' '}
                    </span>
                    {next.data.infoBar.theme}
                  </p>
                )}
                {next.data.infoBar.question && (
                  <p className="text-sm text-brand-ink">
                    <span className="font-semibold text-brand">
                      {pickLocale(locale, 'Question', '問題')}:{' '}
                    </span>
                    {next.data.infoBar.question}
                  </p>
                )}
                <Link
                  to="/agenda"
                  className="inline-block mt-2 font-medium text-brand underline-offset-4 hover:underline"
                >
                  {pickLocale(locale, 'See full agenda →', '查看完整議程 →')}
                </Link>
              </div>
            ) : (
              <p className="text-brand-muted mt-3">
                {pickLocale(locale, 'No upcoming meeting scheduled.', '目前沒有排定的例會。')}
              </p>
            )}
          </div>

          {/* When & where */}
          <div className="rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6">
            <h3 className="font-heading text-base font-semibold text-brand-ink">
              {pickLocale(locale, 'When & Where', '時間與地點')}
            </h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
                  {pickLocale(locale, 'Meets', '聚會')}
                </dt>
                <dd className="mt-0.5 text-brand-ink">{pattern}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
                  {pickLocale(locale, 'Venue', '地點')}
                </dt>
                <dd className="mt-0.5 text-brand-ink">{venue}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
                  {pickLocale(locale, 'Admission', '入場費')}
                </dt>
                <dd className="mt-0.5 text-brand-ink">{admission}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Upcoming events */}
        {upcoming.data && upcoming.data.length > 0 && (
          <div className="mt-8 rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6">
            <h3 className="font-heading text-base font-semibold text-brand-ink">
              {pickLocale(locale, 'Upcoming Events', '近期活動')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {upcoming.data.map((e) => (
                <li key={e.id} className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center rounded-full bg-brand-accent/10 px-2.5 py-0.5 text-xs font-semibold text-brand-accent whitespace-nowrap">
                    {e.date}
                  </span>
                  <span className="text-brand-ink">{e.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PageContainer>
    </div>
  )
}
