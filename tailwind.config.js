/** @type {import('tailwindcss').Config} */
// Colors are intentionally NOT literal hex values here. They reference CSS custom
// properties injected at runtime from config/theme.ts (see src/lib/theme.ts).
// This keeps the PRIME DIRECTIVE intact: no club-specific color lives in code.
//
// Each token uses the `--tm-*-rgb` channel variable (derived from the theme hex
// by themeToCssVars) so Tailwind opacity modifiers work: bg-brand/10, etc.
const token = (name) => `rgb(var(--tm-${name}-rgb) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: token('brand'),
        'brand-accent': token('brand-accent'),
        'brand-ink': token('brand-ink'),
        'brand-surface': token('brand-surface'),
        'brand-highlight': token('brand-highlight'),
        'brand-muted': token('brand-muted'),
        'surface-muted': token('surface-muted'),
        'table-head': token('table-head'),
        'table-zebra': token('table-zebra'),
      },
      fontFamily: {
        heading: 'var(--tm-font-heading)',
        body: 'var(--tm-font-body)',
      },
    },
  },
  plugins: [],
}
