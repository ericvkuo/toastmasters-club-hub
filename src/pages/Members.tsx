import { getPeople } from '@/data/api'
import { useAsync } from '@/lib/useAsync'
import { useLocale } from '@/lib/i18n'
import { pickLocale } from '@/lib/config'
import { PageContainer, PageTitle } from '@/components/Page'
import Avatar from '@/components/Avatar'

export default function Members() {
  const { locale } = useLocale()
  const people = useAsync(() => getPeople(), [])
  const members = (people.data ?? []).filter((p) => p.is_active)

  return (
    <PageContainer>
      <PageTitle
        title={pickLocale(locale, 'Members', '會員')}
        subtitle={pickLocale(locale, 'Meet the members of our club.', '認識本會的會員。')}
      />

      {people.loading && <p className="text-brand-muted">Loading…</p>}

      <div className="grid gap-4 sm:gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {members.map((p) => {
          const name = pickLocale(locale, p.display_name_en, p.display_name_zh ?? undefined)
          return (
            <div
              key={p.id}
              className="rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm p-5 sm:p-6 flex flex-col items-center text-center"
            >
              <div className="rounded-full ring-2 ring-brand/10">
                <Avatar name={name} src={p.headshot_url} size={88} />
              </div>
              <div className="mt-3 text-sm font-semibold text-brand-ink">{name}</div>
              {p.bio && <p className="mt-1 text-xs text-brand-muted line-clamp-3">{p.bio}</p>}
            </div>
          )
        })}
      </div>
    </PageContainer>
  )
}
