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

      {people.loading && <p className="text-gray-500">Loading…</p>}

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {members.map((p) => {
          const name = pickLocale(locale, p.display_name_en, p.display_name_zh ?? undefined)
          return (
            <div
              key={p.id}
              className="bg-white rounded-lg shadow-sm border p-5 flex flex-col items-center text-center"
            >
              <Avatar name={name} src={p.headshot_url} size={88} />
              <div className="mt-3 font-medium">{name}</div>
              {p.bio && <p className="mt-1 text-xs text-gray-500 line-clamp-3">{p.bio}</p>}
            </div>
          )
        })}
      </div>
    </PageContainer>
  )
}
