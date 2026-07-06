import { getOfficerTeam, getPeople } from '@/data/api'
import { useAsync } from '@/lib/useAsync'
import { useLocale } from '@/lib/i18n'
import { pickLocale } from '@/lib/config'
import type { Person } from '@/lib/types'
import { PageContainer, PageTitle } from '@/components/Page'
import Avatar from '@/components/Avatar'

function PersonChip({
  person,
  name,
  locale,
}: {
  person: Person | undefined
  name: string
  locale: string
}) {
  if (!name) return null
  const display = person
    ? pickLocale(locale, person.display_name_en, person.display_name_zh ?? undefined)
    : name
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-full ring-2 ring-brand/10">
        <Avatar name={display} src={person?.headshot_url ?? null} size={48} />
      </div>
      <span className="font-semibold text-brand-ink">{display}</span>
    </div>
  )
}

export default function Officers() {
  const { locale } = useLocale()
  const team = useAsync(() => getOfficerTeam(), [])
  const people = useAsync(() => getPeople(), [])

  const byId = new Map((people.data ?? []).map((p) => [p.id, p]))

  return (
    <PageContainer>
      <PageTitle
        title={pickLocale(locale, 'Officer Team', '幹部團隊')}
        subtitle={pickLocale(locale, 'The team leading our club this year.', '本年度帶領本會的團隊。')}
      />

      {team.loading && <p className="text-brand-muted">Loading…</p>}

      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(team.data ?? []).map((o) => (
          <div
            key={o.id}
            className="rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              {o.role_label}
            </div>
            <div className="mt-3 space-y-3">
              <PersonChip
                person={o.lead_person_id ? byId.get(o.lead_person_id) : undefined}
                name={o.lead_name ?? ''}
                locale={locale}
              />
              {o.deputy_name && (
                <div className="pt-3 border-t border-brand-ink/10">
                  <span className="inline-flex items-center rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand mb-2">
                    {pickLocale(locale, 'Deputy', '副手')}
                  </span>
                  <PersonChip
                    person={o.deputy_person_id ? byId.get(o.deputy_person_id) : undefined}
                    name={o.deputy_name ?? ''}
                    locale={locale}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </PageContainer>
  )
}
