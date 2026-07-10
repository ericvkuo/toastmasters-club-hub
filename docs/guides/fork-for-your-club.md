# Fork this for your club

A start-to-finish path for a moderately technical club officer: from a clone to a
live, branded site. Plan ~1–2 hours including Supabase setup.

## Overview

```
1. Copy repo  →  2. Edit config + theme  →  3. Add logo  →
4. Set up Supabase  →  5. Set env vars  →  6. Deploy  →  7. Promote first officer
```

## 1. Copy the repo

Use it as a template (GitHub "Use this template") or clone and push to your own
remote.

## 2. Edit your config and theme

This is where *all* your club's identity lives. Open
[`config/club.config.json`](../../config/club.config.json) and edit using
[`config/club.config.example.json`](../../config/club.config.example.json) and
the [Config reference](../reference/config.md) as guides:

- `clubId` — a stable slug (e.g. `riverside-1234-56`). **Remember it** — your
  Supabase `clubs.id` must match.
- `identity`, `meeting`, `ui`, `i18n` — your names, cadence, venue, admission,
  email, locales.
- `roles`, `programRowTypes`, `programRowTemplate` — your meeting structure.
- `officerRoles`, `timeControlDefaults`, `socialKinds` — your team and rules.

Then open [`config/theme.ts`](../../config/theme.ts) and set your palette + fonts.
Every UI color derives from here. See
[Config & theme system](../architecture/config-and-theme.md).

Verify nothing leaked into code:

```bash
npm run lint:club-strings
npm run build
```

## 3. Add your logo

Put your logo image in `public/assets/` and point `identity.logoPath` at it
(e.g. `/assets/my-club-logo.svg`). If it's missing the app shows a text emblem.

## 4. Set up Supabase

Create the backend, apply the schema, and seed your data. Full steps:
[Supabase setup](./supabase-setup.md). In short:

1. Create a Supabase project; copy the URL + publishable key (`sb_publishable_...`).
2. Run `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_storage.sql`.
3. Adapt and run a seed (start from `supabase/seed/seed.sql`, change `clubId` and
   data to your club).

## 5. Set environment variables

Copy `.env.example` → `.env`:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<sb_publishable_... key>
```

Run `npm run dev` again — the app now talks to your database.

## 6. Deploy

[Deploy to Cloudflare Pages](./deploy-cloudflare.md): connect the repo, set the
same env vars, build command `npm run build`, output `dist`, then attach your
domain.

## 7. Promote your first officer

Sign in once (so your account exists), then run
[`supabase/bootstrap_first_officer.sql`](../../supabase/bootstrap_first_officer.sql)
with your email + `clubId`. You can now manage everything in the
[officer admin UI](./officer-handbook.md).

## Done
Your club now has its own hub. Members sign in to see assignments and respond to
the meeting question; officers plan meetings and publish the agenda.
