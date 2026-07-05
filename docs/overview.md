# Overview

## What this is

A web app for a Toastmasters club that replaces a manually-maintained Google
Sheet agenda with a proper club hub: a public landing page, Officers and Members
pages (with headshots), a join page, and a flexible meeting **agenda** that
renders mobile-first on screen and prints to a clean **2-page A4**.

It is a **reusable, config-driven template** ("Model B"). Any club can copy the
repo, edit one config file + one theme file, drop in their own Supabase keys,
seed their data, and have their own site. **CHINA Toastmasters Club** ships as the
default config — it is *not* special-cased anywhere in code.

## The prime directive: config/code separation

> No club name, color, role label, address, meeting time, or officer name may
> appear anywhere in source code. All of it lives in
> [`config/club.config.json`](../config/club.config.json) and
> [`config/theme.ts`](../config/theme.ts).

This is what makes the template reusable. It is enforced mechanically by
`npm run lint:club-strings` (see [Scripts](./reference/scripts.md)). A leak is a
bug. See [Config & theme system](./architecture/config-and-theme.md) for how it
works.

## Future-proofing decisions baked in from day one

These cost little now and are expensive to retrofit later:

- **`club_id` on every club-scoped table** + RLS ready to scope by club, so
  multi-tenant is *possible* later. We are single-club today and **not**
  multi-tenant now. See [Data model](./reference/data-model.md).
- **The agenda renderer boundary** — a pure `<AgendaRenderer>` fed a documented
  `AgendaData` contract, so alternate/custom layouts are possible later without
  touching auth or data. See [the contract](./architecture/agenda-renderer.md).
- **Config-driven role set** — meeting roles are config, not a DB enum, so other
  clubs define their own.

## The stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | Static build → thin host layer |
| Styling | Tailwind CSS | Colors via CSS vars from `theme.ts` |
| Routing | React Router | SPA; see [Routes](./reference/routes.md) |
| Backend | Supabase | Postgres + Auth + Storage + RLS; no separate server |
| Hosting | Cloudflare Pages | Standard static output; portable to Vercel/Netlify |
| Auth | Email magic-link **and** Google | Both enabled; user picks |

## The big picture

```
                       config/club.config.json  +  config/theme.ts
                                   │  (all club-specific values)
                                   ▼
  Supabase  ──►  data/api.ts  ──►  data/assembleAgenda.ts  ──►  AgendaData  ──►  <AgendaRenderer/>
  (or seed)      (reads)          (all business logic)         (the contract)    (pure render)
       ▲
  data/admin.ts  ◄── officer admin UI (mutations, officer-only via RLS)
```

When no Supabase keys are present the data layer transparently serves local
**seed fixtures**, so the whole UI (including the agenda + print layout) can be
previewed with `npm run dev` and zero backend. See [Data layer](./architecture/data-layer.md).

## Where to go next

- Want to run it? → [Quick start](./guides/quick-start.md)
- Want your own club's site? → [Fork this for your club](./guides/fork-for-your-club.md)
- Want to understand the design? → [Architecture overview](./architecture/overview.md)
