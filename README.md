# Toastmasters Club Hub

A config-driven web app for a Toastmasters club: a public landing page, Officers
and Members pages with headshots, a join page, and a flexible **meeting agenda**
that renders mobile-first on screen and prints to a clean **2-page A4** — backed
by Supabase (Postgres + Auth + Storage + RLS).

It is a **reusable template**: any club can copy it, edit one config file + one
theme file, drop in their own Supabase keys, seed their data, and have their own
site. **CHINA Toastmasters Club** ships as the default config — it is *not*
special-cased anywhere in code.

## Quick start (preview, no backend)

```bash
npm install
npm run dev
```

With no Supabase keys configured the app runs in **seed-preview mode** on sample
data, so you can browse every page and the agenda's print layout immediately.

## 📚 Documentation

**The [`docs/`](./docs/README.md) folder is the source of truth.** Start there:

- [Overview](./docs/overview.md) — what this is and the design rules.
- [Quick start](./docs/guides/quick-start.md) · [Fork this for your club](./docs/guides/fork-for-your-club.md)
- [Supabase setup](./docs/guides/supabase-setup.md) · [Deploy to Cloudflare](./docs/guides/deploy-cloudflare.md) · [Officer handbook](./docs/guides/officer-handbook.md)
- Reference: [config](./docs/reference/config.md) · [data model](./docs/reference/data-model.md) · [RLS](./docs/reference/rls-policies.md) · [routes](./docs/reference/routes.md) · [components](./docs/reference/components.md) · [scripts](./docs/reference/scripts.md)
- Architecture: [overview](./docs/architecture/overview.md) · [config & theme](./docs/architecture/config-and-theme.md) · [data layer](./docs/architecture/data-layer.md) · [agenda renderer](./docs/architecture/agenda-renderer.md) · [auth & roles](./docs/architecture/auth-and-roles.md)

## Two rules that shape everything

1. **Config/code separation** — no club-specific value lives in source code, only
   in [`config/`](./config/). Enforced by `npm run lint:club-strings`.
2. **The agenda renderer is pure** — all agenda presentation is one data-driven
   component fed a documented `AgendaData` contract.

## Contributing

Code and docs move together — see [CLAUDE.md](./CLAUDE.md) and
[docs/contributing/maintaining-docs.md](./docs/contributing/maintaining-docs.md).

```bash
npm run lint:club-strings   # prime-directive gate
npm run build               # type-check + build
```

## License / branding note

Replace the placeholder emblem in `public/assets/` with your club's real logo.
The official Toastmasters International logo is a trademark — use it only per your
club's licensing.
