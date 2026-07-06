import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/Page'

export default function NotFound() {
  return (
    <PageContainer>
      <div className="text-center py-16 sm:py-24">
        <div className="font-heading font-extrabold text-brand/10 text-8xl sm:text-9xl leading-none">
          404
        </div>
        <h1 className="mt-2 font-heading text-xl font-bold tracking-tight text-brand-ink">
          This page could not be found.
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          The page you're looking for may have moved or no longer exists.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90"
        >
          ← Back home
        </Link>
      </div>
    </PageContainer>
  )
}
