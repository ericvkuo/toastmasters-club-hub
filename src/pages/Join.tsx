import { club, pickLocale } from '@/lib/config'
import { useLocale } from '@/lib/i18n'
import { getSocials } from '@/data/api'
import { useAsync } from '@/lib/useAsync'
import { PageContainer, PageTitle } from '@/components/Page'

export default function Join() {
  const { locale } = useLocale()
  const socials = useAsync(() => getSocials(), [])

  const info: { label: string; value: string }[] = [
    {
      label: pickLocale(locale, 'Meeting Time', '聚會時間'),
      value: pickLocale(locale, club.meeting.patternEn, club.meeting.patternZh),
    },
    {
      label: pickLocale(locale, 'Venue', '地點'),
      value: pickLocale(locale, club.meeting.venueEn, club.meeting.venueZh),
    },
    {
      label: pickLocale(locale, 'Admission', '入場費'),
      value: pickLocale(locale, club.meeting.admissionEn, club.meeting.admissionZh),
    },
    {
      label: pickLocale(locale, 'Email', '電子郵件'),
      value: club.meeting.email,
    },
  ]

  // Link-style socials (excluding the QR-only e-voting/membership kinds).
  const linkSocials = (socials.data ?? []).filter((s) => s.url)

  return (
    <PageContainer>
      <PageTitle
        title={pickLocale(locale, club.ui.joinCtaEn, club.ui.joinCtaZh)}
        subtitle={pickLocale(locale, club.ui.joinBlurbEn, club.ui.joinBlurbZh)}
      />

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6">
          <h3 className="font-heading text-base font-semibold text-brand-ink">
            {pickLocale(locale, 'Visit Us', '來訪我們')}
          </h3>
          <dl className="mt-4 space-y-4 text-sm">
            {info.map((row) => (
              <div key={row.label}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
                  {row.label}
                </dt>
                <dd className="mt-0.5 text-brand-ink">
                  {row.label.startsWith('Email') || row.label.startsWith('電子') ? (
                    <a
                      href={`mailto:${row.value}`}
                      className="font-medium text-brand underline-offset-4 hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6">
          <h3 className="font-heading text-base font-semibold text-brand-ink">
            {pickLocale(locale, 'Connect With Us', '與我們聯繫')}
          </h3>
          {linkSocials.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm">
              {linkSocials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url ?? '#'}
                    className="inline-flex items-center gap-1 font-medium text-brand underline-offset-4 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {s.label}
                    <span aria-hidden="true" className="text-brand-muted">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-brand-muted">
              {pickLocale(locale, 'Social links coming soon.', '社群連結即將推出。')}
            </p>
          )}
          <p className="mt-6 text-sm text-brand-ink/70">
            {pickLocale(locale, club.ui.joinBlurbEn, club.ui.joinBlurbZh)}
          </p>
        </div>
      </div>
    </PageContainer>
  )
}
