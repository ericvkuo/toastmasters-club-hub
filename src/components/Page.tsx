import type { ReactNode } from 'react'

export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-10">{children}</div>
}

export function PageTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-6">
      <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-brand">{title}</h1>
      {subtitle && <p className="text-brand-muted mt-2">{subtitle}</p>}
    </div>
  )
}
