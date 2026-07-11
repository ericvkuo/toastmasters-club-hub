# Scripts & commands

Defined in [`package.json`](../../package.json).

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server (preview mode if no Supabase keys). |
| `npm run build` | `tsc -b` (type-check) **then** `vite build` → `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run typecheck` | Type-check only (no emit). |
| `npm run test` | Run Vitest unit tests (pure logic, e.g. the agenda assembler). |
| `npm run test:watch` | Vitest in watch mode. |
| `npm run lint:club-strings` | Fail if any club-specific value leaked into `src/`. |
| `npm run db:start` | Boot the local Supabase stack in Docker (needs Docker running). |
| `npm run db:stop` | Stop the local Supabase containers (data preserved). |
| `npm run db:reset` | Drop the local DB, re-apply all migrations, re-seed `seed.sql`. |
| `npm run db:status` | Print local stack URLs + keys (API, DB, Studio, email inbox). |

## Local Supabase (`db:*`)

Wrappers around the Supabase CLI for an **isolated local database** so dev never
touches prod. Requires Docker + the Supabase CLI. Full walkthrough:
[Local Supabase guide](../guides/local-supabase.md).

## `lint:club-strings` (the prime-directive gate)

Script: [`scripts/check-club-strings.mjs`](../../scripts/check-club-strings.mjs).
It scans `src/` for:

- club-specific **tokens** (`CHINA`, the club number, `Since 1985`, the ZH club
  name, the venue, the email domain), and
- brand **hex literals** (`#004165`, `#A6093D`, …).

It exits non-zero on any hit. **Allow-list:** `src/data/seed.ts` (the local
preview fixture is the code equivalent of a DB seed). Comments are scanned too,
so even examples must use generic placeholders.

Run it before every commit; wire it into CI as a required check.

## Suggested CI

A minimal pipeline:

```bash
npm ci
npm run lint:club-strings
npm run build
```

## Toolchain versions

- Node ≥ 20 (developed on Node 26).
- See `package.json` for exact dependency versions (kept minimal per the brief).
