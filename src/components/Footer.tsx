import { club } from '@/lib/config'

export default function Footer() {
  return (
    <footer className="bg-brand text-white/80 mt-auto" data-print-hide>
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="font-heading font-semibold text-white">
            {club.identity.nameEn}
          </div>
          {club.identity.nameZh && <div>{club.identity.nameZh}</div>}
        </div>
        <div className="sm:text-right">
          <div>Club No. {club.identity.clubNo} · {club.identity.sinceLabel}</div>
          <a href={`mailto:${club.meeting.email}`} className="hover:text-white">
            {club.meeting.email}
          </a>
        </div>
      </div>
    </footer>
  )
}
