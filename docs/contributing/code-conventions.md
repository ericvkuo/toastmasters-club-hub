# Code conventions

House style and the invariants that keep this template reusable. For the data
model and config shapes, see [Reference](../reference/).

## The invariants (don't break these)

1. **No club-specific value in code.** Names, colors, role labels, addresses,
   times, officer names live only in `config/`. Enforced by
   `npm run lint:club-strings`. The one allow-listed file is `src/data/seed.ts`
   (the preview fixture). See
   [Config & theme system](../architecture/config-and-theme.md).
2. **No hex color in components.** Use Tailwind brand tokens (`bg-brand`,
   `text-brand-accent`, …) which resolve to `theme.ts`. Add colors there.
3. **`AgendaRenderer` stays pure.** No fetching, config, locale, or business
   logic in it — only renders `AgendaData`. See
   [the contract](../architecture/agenda-renderer.md).
4. **Pages don't touch the backend directly.** Reads via `data/api.ts`, writes
   via `data/admin.ts`. Never import `lib/supabase.ts` or `data/seed.ts` from a
   page.
5. **`supabase` can be null.** Always guard with `isSeedMode` / the `db()` helper.
6. **Schema ⟷ types parity.** `src/lib/types.ts` mirrors the SQL schema.
7. **Seed parity.** `src/data/seed.ts` mirrors `supabase/seed/seed.sql`.
8. **RLS is the real guard.** UI gating is UX only; enforce permissions in
   `0002_rls.sql` for any new table.
9. **`club_id` on every club-scoped table** (multi-tenant-ready), with RLS.

## TypeScript / React

- Strict TypeScript; `noUnusedLocals`/`noUnusedParameters` are on — keep it clean.
- Functional components + hooks. Data loading via `useAsync` (gives `reload()`).
- Import aliases: `@/` → `src/`, `@config/` → `config/`.
- Keep dependencies minimal (per the brief). Justify any new one.

## Bilingual (i18n)

- UI strings that are *structural* (nav, buttons) may be inline EN/ZH pairs via
  `pickLocale(locale, en, zh)`.
- Club-specific bilingual values come from config (`*En` / `*Zh` fields).
- Locale state via `useLocale()`; available locales are config-driven.

## Print

- Anything that must not print carries `data-print-hide`.
- The A4 export rules live in `src/index.css` under `@media print`. Test with the
  Agenda page's **Print / Save PDF** button.

## Commits

- Conventional Commits prefixes (`feat:`, `fix:`, `docs:`, `chore:`, …).
- Stage files explicitly by path; never `git add -A`.
- Include the matching doc change in the same commit (see
  [Maintaining the docs](./maintaining-docs.md)).

## Before you commit

```bash
npm run lint:club-strings
npm run build
```

Both must pass.
