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
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16 flex flex-col items-center text-center">
          <Logo className="h-20 w-20 mb-4" />
          {club.identity.nameZh && (
            <h1 className="font-heading font-bold text-2xl sm:text-3xl">
              {club.identity.nameZh}
            </h1>
          )}
          <h2 className="font-heading font-semibold text-lg sm:text-xl text-white/90 mt-1">
            {club.identity.nameEn}
          </h2>
          <p className="mt-2 text-white/80 text-sm">
            Club No. {club.identity.clubNo} · {club.identity.sinceLabel}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Link
              to="/agenda"
              className="px-5 py-2.5 rounded-md bg-white text-brand font-semibold hover:bg-white/90"
            >
              {pickLocale(locale, 'View Agenda', '查看議程')}
            </Link>
            <Link
              to="/join"
              className="px-5 py-2.5 rounded-md border border-white/70 text-white font-semibold hover:bg-white/10"
            >
              {pickLocale(locale, club.ui.joinCtaEn, club.ui.joinCtaZh)}
            </Link>
          </div>
        </div>
      </section>

      <PageContainer>
        {/* Next meeting card */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-heading font-bold text-xl text-brand">
              {pickLocale(locale, 'Next Meeting', '下次例會')}
            </h3>
            {agenda.loading ? (
              <p className="text-gray-500 mt-3">Loading…</p>
            ) : next ? (
              <div className="mt-3 space-y-2">
                <div className="text-2xl font-heading font-bold">
                  {next.meeting.date}
                </div>
                {next.data.infoBar.theme && (
                  <p>
                    <span className="font-semibold text-brand">
                      {pickLocale(locale, 'Theme', '主題')}:{' '}
                    </span>
                    {next.data.infoBar.theme}
                  </p>
                )}
                {next.data.infoBar.question && (
                  <p>
                    <span className="font-semibold text-brand">
                      {pickLocale(locale, 'Question', '問題')}:{' '}
                    </span>
                    {next.data.infoBar.question}
                  </p>
                )}
                <Link to="/agenda" className="inline-block mt-2 text-brand font-medium hover:underline">
                  {pickLocale(locale, 'See full agenda →', '查看完整議程 →')}
                </Link>
              </div>
            ) : (
              <p className="text-gray-500 mt-3">
                {pickLocale(locale, 'No upcoming meeting scheduled.', '目前沒有排定的例會。')}
              </p>
            )}
          </div>

          {/* When & where */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-heading font-bold text-xl text-brand">
              {pickLocale(locale, 'When & Where', '時間與地點')}
            </h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-gray-500">{pickLocale(locale, 'Meets', '聚會')}</dt>
                <dd>{pattern}</dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-500">{pickLocale(locale, 'Venue', '地點')}</dt>
                <dd>{venue}</dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-500">{pickLocale(locale, 'Admission', '入場費')}</dt>
                <dd>{admission}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Upcoming events */}
        {upcoming.data && upcoming.data.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-heading font-bold text-xl text-brand">
              {pickLocale(locale, 'Upcoming Events', '近期活動')}
            </h3>
            <ul className="mt-3 space-y-1 text-sm">
              {upcoming.data.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <span className="font-semibold text-brand-accent whitespace-nowrap">{e.date}</span>
                  <span>{e.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PageContainer>
    </div>
  )
}
