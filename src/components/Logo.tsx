import { useState } from 'react'
import { club } from '@/lib/config'

/**
 * Club logo. Renders the image at identity.logoPath; if it fails to load (e.g.
 * a club hasn't uploaded one yet) it falls back to a text emblem so layout
 * never breaks. All club strings come from config — none hardcoded.
 */
export default function Logo({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-full bg-brand text-white font-heading font-bold ${className}`}
        aria-label={`${club.identity.shortNameEn} logo`}
      >
        {club.identity.clubNo}
      </div>
    )
  }
  return (
    <img
      src={club.identity.logoPath}
      alt={`${club.identity.shortNameEn} logo`}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
