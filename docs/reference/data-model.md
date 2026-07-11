# Data model

Every table, defined in
[`supabase/migrations/0001_schema.sql`](../../supabase/migrations/0001_schema.sql).
TypeScript row shapes live in [`src/lib/types.ts`](../../src/lib/types.ts) and
must mirror this. Access policies: [RLS & roles](./rls-policies.md).

## Conventions

- `clubs.id` is a **text slug** (matches `config.clubId`). All other tables use
  **uuid** primary keys (`gen_random_uuid()`).
- Every club-scoped table carries **`club_id text references clubs(id)`** — the
  future-proofing for multi-club, even though we run single-club today.
- `created_at timestamptz default now()` on most tables.
- Enums: `user_role ('guest','member','officer')`,
  `meeting_status ('scheduled','no_meeting','special')`.

## Entity map

```
clubs ──┬─ people ───────────────┐
        ├─ meetings ─┬─ program_rows ─┬─ role_assignments
        │            │                └─ speeches ── pathway_projects (stub)
        │            ├─ role_assignments (meeting-scope: program_row_id NULL)
        │            ├─ featured_block
        │            └─ awards
        ├─ officer_team ──(lead/deputy)──► people
        ├─ time_control_rules
        ├─ links_socials
        ├─ upcoming_events
        └─ theme_responses ──► meetings, auth.users
profiles ──► auth.users, clubs, people
```

## Tables

### `clubs`
Single row per club. `id, name_en, name_zh, club_no, founded_year, district,
meeting_pattern, meeting_time, venue_zh, venue_en, admission_text, email,
logo_url`. Seeded so multi-tenant is possible later.

### `people`
Roster. Powers the Members page **and** the pick-list officers assign from.
`id, club_id, display_name_en, display_name_zh, headshot_url, bio, joined_date,
is_active, sort_order`. `email` (added in `0005`) is the **sign-in allowlist**:
a new account only becomes a member if its auth email matches an active person's
`email`. Emails are PII — kept out of git; load them separately (see
[Supabase setup](../guides/supabase-setup.md)).

### `profiles`
One row per auth user. `id (=auth.users.id), club_id, person_id, role`. Created by
the `handle_new_user` trigger on signup: if the auth email matches an active
`people.email` → role `member` + auto-linked `person_id`/`club_id`; otherwise role
`guest` (public pages only). See [Auth & roles](../architecture/auth-and-roles.md).

### `meetings`
`id, club_id, meeting_no, date, theme, question, notes, status, attend_members,
attend_guests`. `theme`/`question` are per-meeting (distinct from the config
`campaignWordmark`). `attend_*` carry the recap counts shown on page 2.

### `program_rows`
The **flexible agenda spine** — an ordered, variable-length list per meeting.
`id, meeting_id, sort_order, time, minutes, row_type, program_label, highlight`.
`row_type` is free text validated against `config.programRowTypes` in the UI.
Officers add/remove/reorder freely; nothing about the list is fixed.

### `role_assignments`
Who does what. `id, club_id, meeting_id, program_row_id (nullable), role_key,
person_id (nullable), person_name (free text), notes, sort_order`.
- `program_row_id` set → a per-row assignee (the agenda's current/next columns).
- `program_row_id` NULL → a meeting-scope role (the planning grid).
- `role_key` is config-driven free text, **not** an enum. (The seed/builder use
  `rowAssignee` for the single per-row column cell.)
- Use `person_id` (roster) **or** `person_name` (guests/visitors).

### `speeches`
Prepared speeches attached to a `prepared_speech` program row. `id,
program_row_id, slot, person_id (nullable), speaker_name, title,
pathway_project_id (nullable FK), pathway_text (free text), time_range, is_open`.
`is_open` drives "Still available!". Speaker may be a roster member
(`person_id`) or a free-text guest (`speaker_name`, e.g. "Wilson Huang (KPMG)").

Added in `0004_speech_purposes.sql` for the agenda's **"The ENGAGING Present"**
section: `speech_purpose`, `evaluator_person_id (nullable FK people)`,
`evaluator_name (free text)`, `evaluator_purpose`. The current meeting's speeches
drive ENGAGING Present (speaker + purpose + evaluator + evaluator purpose); the
next meeting's speeches drive the "PROMISING Future" teaser.

### `pathway_projects` (STUB — future phase)
Empty table + FK so `speeches` can reference Pathways data later. For now officers
use `speeches.pathway_text` free text. `id, path_name, level, project_name,
speech_purpose, evaluation_focus`.

### `featured_block`
Page-2 guest/workshop bio. `id, meeting_id, title, person_name, credentials
(text[]), description`. Convention: `title` encodes `"Eyebrow|Person line"`
(split by the assembler).

### `awards`
Last-meeting recap. `id, meeting_id, best_speaker, best_evaluator,
best_topics_speaker, best_session_master, recap_heading`. Attached to the meeting
being recapped's agenda.

### `officer_team`
Powers the Officers page + agenda page-2 table. `id, club_id, role_label,
role_key, lead_person_id/lead_name, deputy_person_id/deputy_name, sort_order`.
Prefer linking to `people`; free-text names allowed.

### `time_control_rules`
`id, club_id, category, category_zh, max_minutes, green, yellow, red, bell, note,
sort_order`. Editable; seeded from `config.timeControlDefaults`.

### `theme_responses`
Member answers to the meeting Question. `id, club_id, meeting_id, person_id
(nullable), author_id (auth user), response_text, created_at`. `author_id` drives
ownership in RLS.

### `links_socials`
`id, club_id, kind, label, url, qr_image_url, sort_order`. The actual URLs/QR
images (config only lists which `kind`s exist).

### `upcoming_events`
`id, club_id, date, label`.

## Storage buckets
Created in
[`0003_storage.sql`](../../supabase/migrations/0003_storage.sql): `assets` (logo,
QR, posters) and `headshots` (people photos). Both public-read, officer-write.

## Keeping types in sync
`src/lib/types.ts` is the TypeScript mirror of these tables. When you change a
table, update the matching interface **and** this page. See
[Maintaining the docs](../contributing/maintaining-docs.md).
