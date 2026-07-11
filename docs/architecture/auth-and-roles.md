# Auth & roles

Authentication is Supabase Auth; authorization is enforced in Postgres RLS, with
the UI mirroring it for UX. The database is the real boundary.

## The three roles

| Role | Who | Can |
| --- | --- | --- |
| **guest** | not logged in | read public info: landing, officers, members, join, meeting date/theme/question |
| **member** | logged-in user | everything a guest sees + full agenda internals + submit their own theme response |
| **officer** | promoted user | full CRUD on all club-scoped data |

A user's role lives in `profiles.role`. Logged-out visitors are treated as
`guest`.

## Sign-in methods

Which methods appear on the login screen is config-driven (`config.auth`):

- **Email magic-link** — `supabase.auth.signInWithOtp(...)` (`auth.emailMagicLink`, on).
- **Google** — `supabase.auth.signInWithOAuth({ provider: 'google' })`
  (`auth.googleSignIn`). **Currently off** — the button is hidden until the Google
  provider is configured in Supabase; flip the flag to re-enable it.

The client supports both; the provider itself is configured in the Supabase
dashboard — see [Supabase setup](../guides/supabase-setup.md).

## How it works in code

```
lib/auth.tsx (AuthProvider)
  ├─ getSession() + onAuthStateChange()  → session
  ├─ loads profiles row                  → profile.role
  └─ exposes { role, session, signInWithEmail, signInWithGoogle, signOut, ... }
         │
         ▼
components/ProtectedRoute.tsx   gates routes by minRole (guest<member<officer)
components/Nav.tsx              shows Sign in / My Dashboard / Admin / Sign out
```

- `AuthProvider` (in [`src/lib/auth.tsx`](../../src/lib/auth.tsx)) wraps the app
  and exposes `useAuth()`.
- `ProtectedRoute` (in [`src/components/ProtectedRoute.tsx`](../../src/components/ProtectedRoute.tsx))
  redirects guests to `/login` and blocks under-privileged users.
- In **preview/seed mode** auth is disabled (`authEnabled = false`); protected
  routes show a "sign-in unavailable" notice instead of redirecting.

## Members-only sign-in (the roster is the allowlist)

Sign-in is open to anyone to *authenticate*, but only **roster members get
access**. The `handle_new_user` trigger (rewritten in `0005_member_allowlist.sql`)
matches the new account's email against active `people.email`:

- **match** → role `member`, auto-linked to that person (`person_id` + `club_id`),
- **no match** → role `guest` (public pages only).

A signed-in non-member sees a "not on the member roster" banner (Layout) and the
member/officer routes show a notice instead of content — RLS also denies them any
private data because it keys off `profiles.role`. This applies to **both**
magic-link and Google. Officers manage the allowlist via the roster editor
(`people.email`); load the initial list once (see
[Supabase setup](../guides/supabase-setup.md)).

> Caveat: the sign-in email must match the roster email. For **Google** that's the
> Google-account email; members whose roster email isn't a Google account should
> use **magic-link**. If someone signed in *before* their email was added, an
> officer sets their email then updates their `profiles.role` (or they re-check
> with support), since the trigger only fires on first signup.

## First-officer bootstrap

There is no officer initially, so the first one is promoted by hand: sign in
once, then run
[`supabase/bootstrap_first_officer.sql`](../../supabase/bootstrap_first_officer.sql)
(set the email + `clubId`). After that, officers can promote others.

## RLS alignment

The UI guards are convenience; the **enforcement** is the RLS policies in
[`supabase/migrations/0002_rls.sql`](../../supabase/migrations/0002_rls.sql).
Summary:

- **Public read:** clubs, people, meetings, officer_team, time_control_rules,
  links_socials, upcoming_events, pathway_projects.
- **Member+ read (agenda internals):** program_rows, role_assignments, speeches,
  featured_block, awards, theme_responses.
- **Officer write:** everything club-scoped.
- **theme_responses:** a member may insert/update/delete only their own
  (`author_id = auth.uid()`); officers manage all.

Helper SQL functions `jwt_role()`, `is_officer()`, `is_member_or_officer()` are
`SECURITY DEFINER` to avoid RLS recursion on `profiles`.

Full table-by-table breakdown: [RLS & roles reference](../reference/rls-policies.md).

## Related
- [Supabase setup](../guides/supabase-setup.md)
- [RLS & roles reference](../reference/rls-policies.md)
- [Data model](../reference/data-model.md)
