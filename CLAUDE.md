# CLAUDE.md — working in this repo

Guidance for AI assistants (and humans) working on the Toastmasters Club Hub.
Read this first, then [`docs/`](./docs/README.md) — **the docs are the source of
truth** for how this project works.

## What this project is

A config-driven, reusable Toastmasters club website (React + Vite + TypeScript +
Tailwind + Supabase). CHINA Toastmasters ships as the default config but is not
special-cased. Start with [docs/overview.md](./docs/overview.md).

## 🔑 The one rule that matters most here

**Docs and code are one unit. Every code change ships with its doc change in the
same commit/PR.** A change that leaves a doc wrong is unfinished.

After (or as) you change code:

1. Open [docs/contributing/maintaining-docs.md](./docs/contributing/maintaining-docs.md).
2. Find the row(s) in **the doc↔code map** matching the files you touched.
3. Update those docs in the same change.
4. If your change fits no row, add a new doc in the correct Diátaxis quadrant
   (`guides/` how-to · `reference/` facts · `architecture/` why) and link it from
   [docs/README.md](./docs/README.md).

Treat this as a definition of done, not an optional follow-up.

## Project invariants (do not break — full list in docs)

See [docs/contributing/code-conventions.md](./docs/contributing/code-conventions.md).
The critical ones:

- **No club-specific value in source code** (names, colors, role labels,
  addresses, times, officer names). They live only in `config/`. Enforced by
  `npm run lint:club-strings`. Only `src/data/seed.ts` may hold real club data
  (it's the preview fixture). → [config & theme](./docs/architecture/config-and-theme.md)
- **No hex colors in components** — use Tailwind brand tokens from `theme.ts`.
- **`AgendaRenderer` is pure** — only renders `AgendaData`; no fetching, config,
  locale, or business logic. → [the contract](./docs/architecture/agenda-renderer.md)
- **Pages never touch the backend directly** — reads via `src/data/api.ts`,
  writes via `src/data/admin.ts`. `supabase` may be `null` (guard with
  `isSeedMode`).
- **Keep mirrors in sync:** `src/lib/types.ts` ⟷ `0001_schema.sql`;
  `src/data/seed.ts` ⟷ `supabase/seed/seed.sql`.
- **RLS is the real authorization** — add policies in `0002_rls.sql` for any new
  table; `club_id` on every club-scoped table.

## Before committing (definition of done)

```bash
npm run lint:club-strings   # prime-directive gate — must pass
npm run build               # type-check + build — must pass
```

Plus the doc checklist in
[maintaining-docs.md](./docs/contributing/maintaining-docs.md#checklist-before-committing).

## Commit rules

- Conventional Commits prefixes (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`).
- Stage files explicitly by path; never `git add -A`/`git add .`.
- Only commit work you authored in this task; if the tree has unrelated changes,
  surface them, don't bundle them.
- Commit/push only when the user asks.

## Where things live (quick map)

| Area | Path | Doc |
| --- | --- | --- |
| Club values | `config/` | [config reference](./docs/reference/config.md) |
| Data reads/writes | `src/data/` | [data layer](./docs/architecture/data-layer.md) |
| Agenda contract | `src/data/agendaData.ts` | [agenda renderer](./docs/architecture/agenda-renderer.md) |
| Schema + RLS | `supabase/` | [data model](./docs/reference/data-model.md) · [RLS](./docs/reference/rls-policies.md) |
| Pages / routes | `src/pages/`, `src/App.tsx` | [routes](./docs/reference/routes.md) |
| Components | `src/components/` | [components](./docs/reference/components.md) |

When in doubt, follow the docs; if the code and a doc disagree, the code is
canonical — fix the doc.
