# Supabase setup

Create the backend, apply the schema, seed data, enable auth, and promote the
first officer. These steps use the Supabase dashboard and cannot be automated
from this repo.

> **Security:** the app only ever uses the browser-safe **publishable** key
> (`sb_publishable_...`). **Never** put the **secret** key (`sb_secret_...`) in the
> app, `.env`, or any committed file — it is server-only.

## 1. Create a project

1. Sign in at <https://supabase.com> and create a project.
2. Project Settings → API keys. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`) → `VITE_SUPABASE_PUBLISHABLE_KEY`

## 2. Apply migrations (in order)

Open the SQL editor and run each file's contents, in order:

1. [`supabase/migrations/0001_schema.sql`](../../supabase/migrations/0001_schema.sql) — tables, enums, signup trigger.
2. [`supabase/migrations/0002_rls.sql`](../../supabase/migrations/0002_rls.sql) — Row Level Security policies.
3. [`supabase/migrations/0003_storage.sql`](../../supabase/migrations/0003_storage.sql) — `assets` + `headshots` buckets and policies.
4. [`supabase/migrations/0004_speech_purposes.sql`](../../supabase/migrations/0004_speech_purposes.sql) — speech purpose + evaluator fields (for "The ENGAGING Present").
5. [`supabase/migrations/0005_member_allowlist.sql`](../../supabase/migrations/0005_member_allowlist.sql) — `people.email` + members-only signup trigger.
6. [`supabase/migrations/0006_api_grants.sql`](../../supabase/migrations/0006_api_grants.sql) — explicit table grants for the API roles (required on databases created under Supabase's newer no-auto-grant default; idempotent on older ones).

(Or use the Supabase CLI and treat these as migrations — `supabase db reset`
locally, or apply the SQL in the dashboard for prod.)

## 3. Seed data

Run [`supabase/seed/seed.sql`](../../supabase/seed/seed.sql) **once**. Edit it
first if your `clubId` differs from `china-5844-67`, and replace the demo data
with your club's. Re-running duplicates meetings — seed once, or truncate first.

**Load member sign-in emails** (for the members-only allowlist): emails are PII
and are **not** in the committed seed. Load them once — either enter each
person's email in the officer roster editor, or run a private
`supabase/seed/member_emails.local.sql` (gitignored) of `update people set
email…` statements. Do this **before** members start signing in, so nobody is
mislabelled `guest`.

The same data exists as a TS fixture (`src/data/seed.ts`) used for preview mode;
keep the two in sync if you change one.

## 4. Enable auth providers

Authentication → Providers:

- **Email** (magic link) — enabled by default. Confirm it's on.
- **Google**:
  1. Create an OAuth client in Google Cloud Console (type: Web application).
  2. Add the Supabase callback to authorized redirect URIs:
     `https://<project-ref>.supabase.co/auth/v1/callback`.
  3. Paste the client ID + secret into the Google provider in Supabase.

Authentication → URL Configuration:

- Set **Site URL** to your deployed domain (and add `http://localhost:5173` for
  local dev) so magic links / OAuth return to the right place.

## 5. Promote the first officer

There is no officer yet, so do it once by hand:

1. In the app, sign in with the founding officer's email (creates an `auth.users`
   row + a `member` profile).
2. In the SQL editor, run
   [`supabase/bootstrap_first_officer.sql`](../../supabase/bootstrap_first_officer.sql),
   editing the email and `clubId`.

That account is now an officer and can promote others (or use SQL again).

## 6. Verify

- Sign out → `/agenda` should prompt to sign in (agenda internals are
  member-only — see [RLS & roles](../reference/rls-policies.md)).
- Sign in as the officer → `/admin` is available; create a meeting and confirm it
  appears on `/agenda`.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| App shows "Preview mode" banner | Env vars missing → still in seed mode. Check `.env` / host env. |
| Sign-in link goes to wrong URL | Site URL / redirect URLs not set in Supabase. |
| Officer can't edit | Profile not promoted, or `club_id` mismatch with `config.clubId`. |
| Empty agenda when logged in as member | No meetings seeded, or RLS blocking — confirm migrations ran. |
