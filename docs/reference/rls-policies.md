# RLS & roles reference

Row Level Security is the **real** authorization boundary (the UI only mirrors
it). Defined in
[`supabase/migrations/0002_rls.sql`](../../supabase/migrations/0002_rls.sql).
Conceptual model: [Auth & roles](../architecture/auth-and-roles.md).

Two Postgres layers work together, and you need **both**:

1. **Table grants** — do the API roles (`anon`, `authenticated`) have
   `SELECT`/`INSERT`/… on the table at all? Set once in
   [`0006_api_grants.sql`](../../supabase/migrations/0006_api_grants.sql).
2. **RLS policies** — of the rows they *can* reach, which are actually visible /
   writable? Set in `0002_rls.sql`.

A missing grant fails first, with `permission denied for table` (SQLSTATE
`42501`) — before any policy runs. See [API grants](#api-grants) below.

## Helper functions

`SECURITY DEFINER` functions (avoid RLS recursion on `profiles`):

| Function | Returns |
| --- | --- |
| `jwt_role()` | the caller's `profiles.role`, or `guest` if none |
| `is_officer()` | `role = 'officer'` |
| `is_member_or_officer()` | `role IN ('member','officer')` |

## Access matrix

| Table | SELECT | INSERT/UPDATE/DELETE |
| --- | --- | --- |
| `clubs` | everyone | officer |
| `people` | everyone | officer |
| `meetings` | everyone | officer |
| `officer_team` | everyone | officer |
| `time_control_rules` | everyone | officer |
| `links_socials` | everyone | officer |
| `upcoming_events` | everyone | officer |
| `pathway_projects` | everyone | officer |
| `program_rows` | member+ | officer |
| `role_assignments` | member+ | officer |
| `speeches` | member+ | officer |
| `featured_block` | member+ | officer |
| `awards` | member+ | officer |
| `theme_responses` | member+ | own (author) insert/update/delete; officer all |
| `profiles` | self or officer | officer (role changes) |
| storage `assets`, `headshots` | everyone (public) | officer |

"everyone" = anon + authenticated. "member+" = member or officer.

## API grants

RLS only runs once a role is allowed to touch the table. The base privileges are
granted explicitly in
[`0006_api_grants.sql`](../../supabase/migrations/0006_api_grants.sql):

| Role | Granted on `public` tables | Then gated by RLS to… |
| --- | --- | --- |
| `anon` | `SELECT` | only rows a `*_public_read` policy allows (e.g. `meetings`, `people`) |
| `authenticated` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | member/officer/author policies |

Granting `anon` `SELECT` on *every* table is safe: tables without a public read
policy (the "member+" rows above) return **zero rows** to a guest — RLS is the
gate, the grant is just the door.

The migration also sets `alter default privileges`, so **tables added by later
migrations inherit these grants automatically** — you don't repeat the grant per
table, only the RLS policies.

> **Why this exists:** Supabase's newer default stopped auto-granting the API
> roles. Our prod project predates that and had the grants implicitly, so the gap
> only surfaced on a fresh database (local `supabase db reset` / a new fork),
> which failed with `permission denied for table`. `0006` makes it reproducible.

## Why agenda internals are member-only

Per the brief, a **guest** sees only flyer-level public info (meeting
date/theme/question, officers, members, how to join). The full agenda —
`program_rows`, `role_assignments`, `speeches`, `featured_block`, `awards` — is
**member+**. So in production a logged-out visitor on `/agenda` sees a prompt to
sign in; the public-facing details live on the Landing/Join pages.

(In preview/seed mode there is no RLS, so the agenda renders fully for
demonstration.)

## theme_responses ownership

A member can write only their own response: policies check
`author_id = auth.uid()`. Officers can manage all. Reads are member+.

## Editing policies

When you add a table or change who may touch it:

1. Add `alter table … enable row level security;`
2. Add the matching `select` / `all` policies (follow the existing naming
   `<table>_public_read` / `<table>_member_read` / `<table>_officer_all`).
3. Update this matrix and [Auth & roles](../architecture/auth-and-roles.md).
4. If a new role concept is introduced, update the helper functions.

Table **grants** are handled automatically for new tables by the
`alter default privileges` in [`0006_api_grants.sql`](../../supabase/migrations/0006_api_grants.sql),
so you normally only write the RLS policies. Verify a fresh DB works with
`npm run db:reset` (see [Local Supabase](../guides/local-supabase.md)).
