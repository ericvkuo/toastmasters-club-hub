# Data layer

The data layer is the boundary between the UI and "where the data lives". Pages
call it; it hides whether data comes from Supabase or local seed fixtures.

## The four files

| File | Role | Used by |
| --- | --- | --- |
| [`src/data/api.ts`](../../src/data/api.ts) | **Reads** (Supabase or seed) | all pages |
| [`src/data/admin.ts`](../../src/data/admin.ts) | **Writes** (Supabase only, officer) | admin pages |
| [`src/data/assembleAgenda.ts`](../../src/data/assembleAgenda.ts) | Raw rows → `AgendaData` | `api.ts` |
| [`src/data/seed.ts`](../../src/data/seed.ts) | Local preview fixtures | `api.ts` (seed mode) |

Plus [`src/lib/types.ts`](../../src/lib/types.ts) — the raw DB row shapes, which
mirror the SQL schema.

## Seed mode vs. Supabase mode

`src/lib/supabase.ts` computes one flag:

```ts
export const isSeedMode = forceSeed || !url || !publishableKey
export const supabase = isSeedMode ? null : createClient(url, publishableKey, …)
```

- **No env keys (or `VITE_USE_SEED_DATA=true`)** → `isSeedMode = true`,
  `supabase = null`. Reads come from `seed.ts`; writes throw; auth is disabled.
- **Keys present** → real client; reads/writes hit Postgres (subject to RLS).

Every function in `api.ts` branches on `isSeedMode` so the two modes share one
interface. This is why `npm run dev` works with no backend.

> **Invariant:** `supabase` may be `null`. Always guard with `isSeedMode` or the
> `db()` helper (in `admin.ts`) before using it.

## Reads: `api.ts`

Returns raw domain objects or assembled view data. Key functions:

- `getAgenda(meetingId, locale)` → `{ data: AgendaData, meeting, next }` —
  fetches the current + next meeting bundles and runs `assembleAgenda`.
- `listMeetings()`, `getMeetingBundle(id)` — meetings and their related rows.
- `getPeople()`, `getOfficerTeam()`, `getSocials()`, `getUpcoming()`,
  `getTimeControl()`, `getClubRow()` — club-level lists.
- `getMyAssignments(personId)`, `getThemeResponses(meetingId)`,
  `submitThemeResponse(...)` — the member view.
- `getMeetingScopeAssignments(meetingIds)` — the planning grid.

A `MeetingBundle` (defined in `types.ts`) groups a meeting with its
`programRows`, `assignments`, `speeches`, `featured`, and `award` — the unit the
agenda assembler needs.

See the full list in [Reference → Components/scripts] and the source for
signatures.

## The assembler: `assembleAgenda.ts`

A **pure function**: `(raw rows + locale) → AgendaData`. It is where *all* agenda
business logic lives, deliberately kept out of the renderer:

- joins assignee names for each program row (person link or free text);
- aligns the current meeting's rows with the next meeting's rows by `sort_order`
  (the side-by-side columns);
- applies the open-role marker (`config.openRoleMarker`) to empty speech slots;
- resolves EN/ZH via `pickLocale`;
- formats labels ("Meeting No. 1552", "Attend Members: 12", time-control detail
  strings, etc.).

Because it is pure, it is trivially testable and the renderer stays dumb. See
[the contract](./agenda-renderer.md).

## Writes: `admin.ts`

Officer-only mutations. Every function calls `db()`, which throws if
`supabase` is null (preview mode). Highlights:

- `createMeeting()` pre-fills program rows from `config.programRowTemplate`.
- `reorderProgramRows(ids)` writes `sort_order` to match array order.
- `setMeetingRole()` / `setRowAssignee()` upsert a single assignment for a
  (meeting, role) or (row) cell — the planning grid and builder use these.
- `upsertAward()` / `upsertFeatured()` — one-per-meeting blocks.
- `uploadFile(bucket, file)` → public URL (Storage).

RLS is the real guard; `admin.ts` is just the typed client. See
[Auth & roles](./auth-and-roles.md) and [RLS reference](../reference/rls-policies.md).

## Seed fixtures: `seed.ts`

A faithful in-memory copy of the club's meeting #1552 (current) plus the
following meeting #1553 (next), plus roster, officer team, time control,
socials, and upcoming
events. It mirrors `supabase/seed/seed.sql` so preview and real deployments show
the same thing.

> Keep `seed.ts` and `supabase/seed/seed.sql` in sync — they represent the same
> data in two forms. See [Maintaining the docs](../contributing/maintaining-docs.md).

## Related
- [The Agenda renderer contract](./agenda-renderer.md)
- [Data model](../reference/data-model.md)
- [Auth & roles](./auth-and-roles.md)
