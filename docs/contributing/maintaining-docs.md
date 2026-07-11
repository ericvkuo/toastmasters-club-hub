# Maintaining the docs

These docs are the **source of truth** and must stay in lockstep with the code.
The rule is simple:

> **Every code change ships with its doc change in the same commit/PR.**
> A change that makes a doc wrong is incomplete until the doc is fixed.

This page is the contract for keeping that true. The repo's root
[`CLAUDE.md`](../../CLAUDE.md) instructs the AI assistant to follow it on every
change.

## Principles

1. **Single source per fact.** Each fact lives in exactly one doc; others link to
   it. Don't restate the config field list, the data model, etc. — link.
2. **Code is canonical for *how*; docs are canonical for *why* and *how-to*.**
   Reference docs describe what the code currently is; if they disagree, the code
   wins and the doc is a bug.
3. **Doc-as-code.** Docs live in the repo, are reviewed in the same PR, and use
   relative links so they survive moves.
4. **Diátaxis.** Put new content in the right quadrant: how-to → `guides/`,
   facts → `reference/`, rationale → `architecture/`. See the
   [docs index](../README.md).

## The doc↔code map

When you touch the left column, update the right column **in the same change**.

| If you change… | Update these docs |
| --- | --- |
| `config/club.config.json` shape / new field | [reference/config.md](../reference/config.md); if it's a new club value, [architecture/config-and-theme.md](../architecture/config-and-theme.md) |
| `config/theme.ts` tokens | [reference/config.md](../reference/config.md) (theme table), [architecture/config-and-theme.md](../architecture/config-and-theme.md) |
| `src/lib/config.ts` (`ClubConfig`, helpers) | [reference/config.md](../reference/config.md) |
| `supabase/migrations/0001_schema.sql` (tables/columns) | [reference/data-model.md](../reference/data-model.md) **and** `src/lib/types.ts` |
| `src/lib/types.ts` | [reference/data-model.md](../reference/data-model.md) (keep mirrored) |
| `supabase/migrations/0002_rls.sql` | [reference/rls-policies.md](../reference/rls-policies.md), [architecture/auth-and-roles.md](../architecture/auth-and-roles.md) |
| `supabase/migrations/0003_storage.sql` | [reference/data-model.md](../reference/data-model.md) (storage), [reference/rls-policies.md](../reference/rls-policies.md) |
| `src/data/agendaData.ts` (the contract) | [architecture/agenda-renderer.md](../architecture/agenda-renderer.md) (and the file's own doc comments) |
| `src/data/assembleAgenda.ts` | [architecture/data-layer.md](../architecture/data-layer.md), [architecture/agenda-renderer.md](../architecture/agenda-renderer.md) |
| `src/data/api.ts` / `admin.ts` (new functions) | [architecture/data-layer.md](../architecture/data-layer.md) |
| `src/data/seed.ts` | also update `supabase/seed/seed.sql` (keep in sync); note in [architecture/data-layer.md](../architecture/data-layer.md) if structure changes |
| `src/components/AgendaRenderer.tsx` | [architecture/agenda-renderer.md](../architecture/agenda-renderer.md) |
| Other `src/components/*` | [reference/components.md](../reference/components.md) |
| `src/App.tsx` routes / `src/pages/*` | [reference/routes.md](../reference/routes.md) |
| `src/lib/auth.tsx`, `ProtectedRoute.tsx` | [architecture/auth-and-roles.md](../architecture/auth-and-roles.md), [reference/routes.md](../reference/routes.md) |
| `package.json` scripts / `scripts/*` | [reference/scripts.md](../reference/scripts.md) |
| `supabase/config.toml`, local-dev `db:*` scripts | [guides/local-supabase.md](../guides/local-supabase.md), [reference/scripts.md](../reference/scripts.md) |
| `.github/workflows/*`, `.claude/settings.json`, `.claude/hooks/*`, branch/PR rules | [contributing/workflow.md](./workflow.md) (and CLAUDE.md ▸ Development workflow) |
| `public/_redirects`, `_headers`, deploy config | [guides/deploy-cloudflare.md](../guides/deploy-cloudflare.md) |
| Anything touching how a club sets up | [guides/fork-for-your-club.md](../guides/fork-for-your-club.md), [guides/supabase-setup.md](../guides/supabase-setup.md) |
| New admin capability / UI flow | [guides/officer-handbook.md](../guides/officer-handbook.md) |

If a change doesn't map to any row, it probably needs a new doc — add it to the
right quadrant and link it from [docs/README.md](../README.md).

## Checklist before committing

- [ ] Updated every doc in the map row(s) for what I changed.
- [ ] `src/lib/types.ts` ⟷ `0001_schema.sql` still agree (if schema touched).
- [ ] `src/data/seed.ts` ⟷ `supabase/seed/seed.sql` still agree (if seed touched).
- [ ] New club value? It's in `config/*` (not code) and in the config reference.
- [ ] `npm run lint:club-strings` passes.
- [ ] `npm run build` passes.
- [ ] Internal doc links resolve (relative paths).

## Style

- Lead with the answer; keep paragraphs short.
- Prefer tables for field/route/policy lists.
- Use fenced code blocks with a language.
- Link with **relative paths** (`../reference/config.md`), never absolute URLs to
  the repo.
- Use real content, not placeholders, except where teaching a template.
