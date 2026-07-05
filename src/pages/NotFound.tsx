import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/Page'

export default function NotFound() {
  return (
    <PageContainer>
      <div className="text-center py-16">
        <h1 className="font-heading font-bold text-4xl text-brand">404</h1>
        <p className="mt-2 text-gray-600">This page could not be found.</p>
        <Link to="/" className="inline-block mt-6 text-brand font-medium hover:underline">
          ← Back home
        </Link>
      </div>
    </PageContainer>
  )
}
