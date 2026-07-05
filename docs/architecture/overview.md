# Architecture overview

This page explains how the pieces fit together. For exact field/table/route
lists, see [Reference](../reference/). For step-by-step tasks, see
[Guides](../guides/).

## Layers

```
┌─────────────────────────────────────────────────────────────────┐
│ config/        club.config.json · club.config.example.json       │
│                theme.ts                  (all club-specific data) │
├─────────────────────────────────────────────────────────────────┤
│ src/lib/       config.ts · theme.ts · supabase.ts · auth.tsx     │
│                i18n.tsx · types.ts · useAsync.ts                  │
├─────────────────────────────────────────────────────────────────┤
│ src/data/      agendaData.ts (contract) · assembleAgenda.ts      │
│                api.ts (reads) · admin.ts (writes) · seed.ts       │
├─────────────────────────────────────────────────────────────────┤
│ src/components AgendaRenderer · Nav · Footer · Avatar ·          │
│                PersonPicker · Logo · Page · ProtectedRoute        │
├─────────────────────────────────────────────────────────────────┤
│ src/pages/     Landing · Officers · Members · Agenda · Join ·    │
│                Login · Member · admin/*                           │
├─────────────────────────────────────────────────────────────────┤
│ supabase/      migrations/ (schema, RLS, storage) · seed/ ·      │
│                bootstrap_first_officer.sql                        │
└─────────────────────────────────────────────────────────────────┘
```

### Dependency rules (what may import what)

- **Pages** import from `data/`, `components/`, `lib/`. Pages never import the
  Supabase client (`lib/supabase.ts`) or `data/seed.ts` directly — they go
  through `data/api.ts` / `data/admin.ts`.
- **`data/api.ts`** decides between Supabase and seed (`isSeedMode`) and is the
  *only* read path. **`data/admin.ts`** is the only write path (officer-only).
- **`AgendaRenderer`** imports *only* the `AgendaData` type. No fetching, no
  config, no locale. See [the contract](./agenda-renderer.md).
- **Everything club-specific** comes from `config/` via `lib/config.ts`.

## The agenda data flow (the core path)

1. A page (e.g. `pages/Agenda.tsx`) calls `getAgenda()` in `data/api.ts`.
2. `api.ts` fetches the raw rows — from Supabase, or from `data/seed.ts` in
   preview mode — as a `MeetingBundle` plus club-level lists.
3. `assembleAgenda.ts` turns those raw rows into a render-ready `AgendaData`
   object. **All business logic lives here**: joining assignee names, applying
   the "open role" marker, locale resolution, aligning the current/next columns,
   formatting labels.
4. `<AgendaRenderer data={...} />` renders that object and nothing else.

Why the split? So the renderer can later be swapped or forked without touching
data/auth. See [the contract](./agenda-renderer.md).

## Seed mode vs. Supabase mode

`lib/supabase.ts` exports `isSeedMode`. It is `true` when the Supabase env vars
are missing (or `VITE_USE_SEED_DATA=true`). In seed mode:

- Reads come from `data/seed.ts` (a faithful fixture of meeting #1545/#1546).
- Auth is disabled; member/officer routes show a "sign-in unavailable" notice.

This lets anyone preview the full UI with `npm run dev` and no backend. See
[Data layer](./data-layer.md).

## Theming

`theme.ts` is the single source of every color and font. At startup
`lib/theme.ts#applyTheme()` injects them as CSS custom properties; Tailwind
tokens (`bg-brand`, `text-brand-accent`, …) resolve to those vars. No component
contains a hex literal. See [Config & theme system](./config-and-theme.md).

## Related explanations

- [Config & theme system](./config-and-theme.md)
- [Data layer](./data-layer.md)
- [The Agenda renderer contract](./agenda-renderer.md)
- [Auth & roles](./auth-and-roles.md)
