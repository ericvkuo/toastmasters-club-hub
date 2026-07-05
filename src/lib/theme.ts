import { theme, themeToCssVars } from '@config/theme'

/**
 * Inject the club theme as CSS custom properties on :root, once at startup.
 * Tailwind's color tokens (bg-brand, text-brand-accent, ...) resolve to these.
 */
export function applyTheme(): void {
  const vars = themeToCssVars(theme)
  const root = document.documentElement
  for (const [name, value] of Object.entries(vars)) {
    root.style.setProperty(name, value)
  }
}

export { theme }
