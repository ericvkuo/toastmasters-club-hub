# Development workflow

How changes get from an idea to production **safely**, now that the app is live
and `main` auto-deploys to `https://china-tmc.castorbase.com`.

> TL;DR: branch → PR → review the Cloudflare preview → CI green → merge to `main`.
> Never commit to `main` directly.

## Branch model

- **`main`** = production. Protected. Every push to it auto-deploys. No direct
  commits.
- **Feature branches:** `feat/…`, `fix/…`, `docs/…`, `chore/…`.

```
feat/xyz ──push──▶ Cloudflare preview URL  +  CI checks
                    │  review the live preview
                    ▼
              PR → approve → merge to main → auto-deploy to prod
```

## The loop

1. `git switch -c feat/short-name`
2. Make the change. Keep the [invariants](./code-conventions.md) and the
   [doc↔code map](./maintaining-docs.md) — docs ship in the same PR.
3. Run the definition of done locally:
   ```bash
   npm run lint:club-strings
   npm run test
   npm run build
   ```
4. Push the branch and open a PR. **Cloudflare builds a preview deployment**
   (`https://<hash>.<project>.pages.dev`) — review the change there, live.
5. When **CI is green** and the preview looks right, merge to `main`. Deletion of
   the branch triggers nothing; the merge to `main` deploys prod.

## Guard rails (already set up)

- **Claude hook** — `.claude/hooks/pre-bash-guard.mjs` (wired in
  `.claude/settings.json`) blocks: committing on `main`, pushing to `origin main`,
  force-adding PII files (`*.csv`, `*.local.sql`), and commits that fail
  `lint:club-strings`.
- **CI** — `.github/workflows/ci.yml` runs `lint:club-strings` + `test` + `build`
  on every PR to `main` (and on pushes to `main`).
- **Branch protection (do this once in GitHub):** Settings → Branches → add a rule
  for `main` → *Require a pull request before merging* + *Require status checks to
  pass* (select the **CI / verify** check). This makes the workflow mandatory, not
  just convention.

## Local testing must not touch prod data

Local dev and prod currently share one Supabase project, so **local edits mutate
production**. Before doing real work, isolate:

- **Recommended — Supabase CLI local dev (free):** `supabase start` runs Postgres
  + Studio in Docker. Point `.env` at the local stack
  (`VITE_SUPABASE_URL=http://localhost:54321`, local publishable key). Apply
  `supabase/migrations/*` + seed locally. Fully offline, zero prod risk, and it
  makes migrations reproducible (no hand-pasting SQL).
- **Alternative — a second Supabase project** as permanent "staging" for local +
  preview builds; keep the prod project for `main` only.
- **Quick throwaway UI work:** set `VITE_USE_SEED_DATA=true` in `.env` to use the
  local seed fixtures with no backend at all (no auth/editing).

If previews should support login, add `https://*.<project>.pages.dev/**` to the
Supabase **redirect URLs** and set the **Preview** env vars in Cloudflare.

## Migrations

- Append-only, numbered (`000N_name.sql`); never edit one that's been applied.
- Update `src/lib/types.ts` (and [data-model.md](../reference/data-model.md)) in
  the same change. Keep `src/data/seed.ts` ⟷ `supabase/seed/seed.sql` in sync.
- Apply in order; PII loaders stay in gitignored `*.local.sql`.

## Tests

`npm run test` (Vitest) covers the **pure logic** — currently
`src/data/assembleAgenda.ts` (the agenda contract builder). Add tests here when
you touch the assembler, config resolution, or any other pure function. UI and
data-fetching aren't unit-tested; verify those via the preview deployment.

## Definition of done (per PR)

- [ ] `lint:club-strings`, `test`, `build` all pass locally (CI re-checks).
- [ ] Docs updated per the [doc↔code map](./maintaining-docs.md).
- [ ] Schema change? `types.ts` + data-model doc updated; migration is additive.
- [ ] Seed change? `seed.ts` ⟷ `seed.sql` still match.
- [ ] No PII or secrets added to git.
- [ ] Reviewed the Cloudflare preview.
