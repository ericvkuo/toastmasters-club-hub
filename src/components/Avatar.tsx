import { useState } from 'react'

/** Initials from a display name, e.g. "Emma Liu" -> "EL". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Headshot with graceful initials fallback. Used on Officers and Members pages.
 */
export default function Avatar({
  name,
  src,
  size = 96,
}: {
  name: string
  src: string | null
  size?: number
}) {
  const [failed, setFailed] = useState(false)
  const dim = { width: size, height: size }
  if (!src || failed) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-brand/10 text-brand font-heading font-semibold ring-1 ring-brand-ink/10"
        style={{ ...dim, fontSize: size * 0.36 }}
        aria-label={name}
      >
        {initials(name)}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={name}
      style={dim}
      className="rounded-full object-cover ring-1 ring-brand-ink/10"
      onError={() => setFailed(true)}
    />
  )
}
