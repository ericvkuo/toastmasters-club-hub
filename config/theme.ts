/**
 * config/theme.ts — the SINGLE source of every color and font in the UI.
 *
 * PRIME DIRECTIVE: no club-specific color or font literal may appear anywhere
 * else in the codebase. Components reference semantic Tailwind tokens
 * (bg-brand, text-brand-accent, ...) which map to the CSS variables that
 * `applyTheme()` injects from this object at startup. To re-skin for another
 * club, edit ONLY this file (and club.config.json).
 *
 * Colors MUST be 6-digit hex (#rrggbb): `themeToCssVars()` also derives
 * `--tm-*-rgb` channel triplets from them so Tailwind opacity modifiers
 * (bg-brand/10, ring-brand/20, ...) work with the theme.
 *
 * Defaults below match the CHINA Toastmasters reference PDF:
 *   - Toastmasters blue table header (#004165-ish)
 *   - Toastmasters maroon/red accent (#A6093D-ish) for the theme wordmark
 *   - light-blue highlighted program rows
 */
export interface ClubTheme {
  colors: {
    /** Primary brand color — table headers, primary buttons, nav. */
    brand: string
    /** Accent — theme wordmark, key highlights (TM maroon/red). */
    brandAccent: string
    /** Default text color. */
    brandInk: string
    /** Card background. */
    brandSurface: string
    /** Highlighted program-row fill. */
    brandHighlight: string
    /** Muted text and borders. */
    brandMuted: string
    /** App/page background behind cards. */
    surfaceMuted: string
    /** Program/agenda table header fill. */
    tableHead: string
    /** Zebra-striping fill for alternate table sections. */
    tableZebra: string
  }
  fonts: {
    heading: string
    body: string
  }
}

export const theme: ClubTheme = {
  colors: {
    brand: '#004165',
    brandAccent: '#A6093D',
    brandInk: '#1a1a1a',
    brandSurface: '#ffffff',
    brandHighlight: '#9fc1e8',
    brandMuted: '#6b7280',
    surfaceMuted: '#f3f5f9',
    tableHead: '#5b8fc7',
    tableZebra: '#dfe7f3',
  },
  fonts: {
    heading:
      "'Inter', -apple-system, 'Helvetica Neue', 'PingFang TC', 'Microsoft JhengHei', sans-serif",
    body: "'Inter', -apple-system, 'Helvetica Neue', 'PingFang TC', 'Microsoft JhengHei', sans-serif",
  },
}

/** '#004165' → '0 65 101' (space-separated channels for Tailwind <alpha-value>). */
function hexToRgbChannels(hex: string): string | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Map the theme object to the CSS custom properties Tailwind reads. */
export function themeToCssVars(t: ClubTheme): Record<string, string> {
  const colorVars: Record<string, string> = {
    '--tm-brand': t.colors.brand,
    '--tm-brand-accent': t.colors.brandAccent,
    '--tm-brand-ink': t.colors.brandInk,
    '--tm-brand-surface': t.colors.brandSurface,
    '--tm-brand-highlight': t.colors.brandHighlight,
    '--tm-brand-muted': t.colors.brandMuted,
    '--tm-surface-muted': t.colors.surfaceMuted,
    '--tm-table-head': t.colors.tableHead,
    '--tm-table-zebra': t.colors.tableZebra,
  }
  const vars: Record<string, string> = {
    ...colorVars,
    '--tm-font-heading': t.fonts.heading,
    '--tm-font-body': t.fonts.body,
  }
  for (const [name, value] of Object.entries(colorVars)) {
    const rgb = hexToRgbChannels(value)
    if (rgb) vars[`${name}-rgb`] = rgb
  }
  return vars
}
