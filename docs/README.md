# Documentation

Welcome to the **Toastmasters Club Hub** documentation. These docs are the
**source of truth** for the project: they are kept in lockstep with the code, and
every code change ships with the matching doc change (see
[Maintaining the docs](./contributing/maintaining-docs.md)).

> **New here?** Start with the [Overview](./overview.md), then the
> [Quick start](./guides/quick-start.md).

---

## How these docs are organized

We follow the [Diátaxis](https://diataxis.fr/) framework — four distinct kinds of
documentation, each serving a different need. Knowing which quadrant you want
gets you to the right page fast:

| Quadrant | When you want to… | Folder |
| --- | --- | --- |
| **Tutorials / How-to** | *do* a specific task, step by step | [`guides/`](./guides/) |
| **Reference** | *look up* exact facts (fields, tables, routes) | [`reference/`](./reference/) |
| **Explanation** | *understand* why the system is shaped this way | [`architecture/`](./architecture/) |
| **Contributing** | *change* the code or these docs | [`contributing/`](./contributing/) |

---

## Map of the docs

### Start here
- [Overview](./overview.md) — what this is, the prime directive, the big picture.

### Guides (how-to)
- [Quick start](./guides/quick-start.md) — run the app locally in preview mode.
- [Fork this for your club](./guides/fork-for-your-club.md) — from clone to live site.
- [Supabase setup](./guides/supabase-setup.md) — create the backend, apply schema, seed.
- [Local Supabase](./guides/local-supabase.md) — an isolated dev database in Docker.
- [Deploy to Cloudflare Pages](./guides/deploy-cloudflare.md) — build, env, custom domain.
- [Officer handbook](./guides/officer-handbook.md) — using the admin UI day to day.

### Reference (look it up)
- [Config reference](./reference/config.md) — every field in `club.config.json`.
- [Data model](./reference/data-model.md) — every table, column, relationship.
- [RLS & roles](./reference/rls-policies.md) — who can read/write what.
- [Routes & pages](./reference/routes.md) — every URL and the page behind it.
- [Components](./reference/components.md) — the shared UI building blocks.
- [Scripts & commands](./reference/scripts.md) — npm scripts and tooling.

### Architecture (understand why)
- [Architecture overview](./architecture/overview.md) — layers and data flow.
- [Config & theme system](./architecture/config-and-theme.md) — the template's heart.
- [Data layer](./architecture/data-layer.md) — seed vs. Supabase, reads vs. writes.
- [The Agenda renderer contract](./architecture/agenda-renderer.md) — the stable seam.
- [Auth & roles](./architecture/auth-and-roles.md) — sessions, gating, RLS alignment.

### Contributing
- [Development workflow](./contributing/workflow.md) — branches, PRs, previews, local testing, CI.
- [Maintaining the docs](./contributing/maintaining-docs.md) — the doc↔code map and rules.
- [Code conventions](./contributing/code-conventions.md) — house style and invariants.

---

## The two rules that shape everything

1. **Config/code separation (the prime directive).** No club-specific value
   (name, color, role label, address, time, officer name) may live in source
   code — only in [`config/`](../config/). Enforced by `npm run lint:club-strings`.
2. **The agenda renderer is pure.** All agenda presentation lives in one
   data-driven component that only renders a documented `AgendaData` object — no
   fetching, no business logic. See [the contract](./architecture/agenda-renderer.md).

Everything else follows from these two.
