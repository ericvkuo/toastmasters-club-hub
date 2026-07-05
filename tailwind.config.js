/** @type {import('tailwindcss').Config} */
// Colors are intentionally NOT literal hex values here. They reference CSS custom
// properties injected at runtime from config/theme.ts (see src/lib/theme.ts).
// This keeps the PRIME DIRECTIVE intact: no club-specific color lives in code.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: 'var(--tm-brand)',
        'brand-accent': 'var(--tm-brand-accent)',
        'brand-ink': 'var(--tm-brand-ink)',
        'brand-surface': 'var(--tm-brand-surface)',
        'brand-highlight': 'var(--tm-brand-highlight)',
        'brand-muted': 'var(--tm-brand-muted)',
        'table-head': 'var(--tm-table-head)',
        'table-zebra': 'var(--tm-table-zebra)',
      },
      fontFamily: {
        heading: 'var(--tm-font-heading)',
        body: 'var(--tm-font-body)',
      },
    },
  },
  plugins: [],
}
