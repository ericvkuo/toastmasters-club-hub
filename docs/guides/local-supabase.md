# Local Supabase (isolated dev database)

Run a **complete Supabase stack on your machine** — Postgres, Auth, Storage,
Studio, and a fake email inbox — so you can develop and test without ever
touching production data. This is the recommended way to work on anything that
reads or writes the database.

> **Why bother?** Prod and local otherwise share one Supabase project, so a local
> officer edit mutates the live club's data. A local stack removes that risk
> entirely: your `.env` points at `127.0.0.1`, prod credentials stay in
> Cloudflare only.

## Prerequisites (one-time)

| Tool | Install | Check |
| --- | --- | --- |
| **Docker Desktop** (required — the stack runs in containers) | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) | `docker info` prints server details (daemon running) |
| **Supabase CLI** | `brew install supabase/tap/supabase` | `supabase --version` |

Docker Desktop must be **running** before any `db:*` command below. If `docker info`
errors with "Cannot connect to the Docker daemon", open Docker Desktop and wait
for the whale icon to go steady.

> The project is already initialized: `supabase/config.toml` is committed. You do
> **not** run `supabase init` again.

## The daily loop

```bash
npm run db:start     # boots the local stack in Docker (first run pulls images — slow)
# ... it prints a table of URLs + keys. Copy "API URL" and "anon key". ...
npm run db:reset     # applies migrations 0001–0005 + seeds seed.sql into the local DB
npm run dev          # Vite dev server → talks to your LOCAL Supabase
```

When you're done for the day:

```bash
npm run db:stop      # stops the containers (data is preserved for next start)
```

`npm run db:reset` is your undo button: it drops the local DB, re-runs every
migration, and re-seeds — a clean slate in seconds, no effect on prod.

## Point `.env` at local

After the **first** `npm run db:start`, copy the printed values into `.env`
(see [`.env.example`](../../.env.example)):

```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_PUBLISHABLE_KEY=<the "anon key" printed by db:start>
VITE_USE_SEED_DATA=false
```

The local anon key is a fixed demo value (safe to keep in your local `.env`; it's
gitignored regardless). Re-print it anytime with `npm run db:status`.

Production values never go in `.env` — they live only in the Cloudflare Pages
dashboard. See [deploy guide](./deploy-cloudflare.md).

## Where everything runs

`npm run db:status` prints these. Defaults:

| Service | URL | Use |
| --- | --- | --- |
| API (REST/Auth/Storage) | <http://127.0.0.1:54321> | what the app talks to (`VITE_SUPABASE_URL`) |
| Postgres | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` | direct SQL / GUI clients |
| **Studio** | <http://127.0.0.1:54323> | dashboard + SQL editor (like the cloud one) |
| **Email inbox** (Mailpit) | <http://127.0.0.1:54324> | catches magic-link emails — nothing is really sent |

## Testing members-only login locally

Sign-in is members-only: an account only becomes a `member` if its email matches
an active roster `people.email` (the `handle_new_user` trigger from
`0005_member_allowlist.sql`). The committed seed loads people with **`email` null**,
so no one matches until you load the real emails.

To exercise the allowlist locally:

1. `npm run db:reset` (loads the roster).
2. Open **local Studio** → SQL editor → paste the contents of the gitignored
   `supabase/seed/member_emails.local.sql` and run it. (Kept out of the auto-seed
   on purpose — it's PII and must stay out of git.)
3. In the app, request a magic link for one of those roster emails.
4. Open the **email inbox** (<http://127.0.0.1:54324>), click the link → you land
   signed-in as a `member`. Try a non-roster email → you get the "not a club
   member" notice instead.

Magic-link auth works fully offline this way — the email is captured by Mailpit,
never sent.

> **Google OAuth is not wired for local dev.** It needs a separate OAuth client
> pointed at localhost; not worth it for routine work. Test Google sign-in on a
> Cloudflare **preview** deployment instead. Magic-link covers local auth testing.

## Notes & gotchas

- **First `db:start` is slow** — it downloads several Docker images. Later starts
  are fast.
- **Postgres version:** `config.toml` pins `major_version = 17`. If a future
  `supabase db pull`/`db push` warns about a mismatch, set it to whatever
  `SHOW server_version;` returns on the prod DB.
- **Applying migrations to prod is still manual** (Studio SQL editor on the cloud
  project) per our workflow — this local setup does not push to prod. See
  [workflow](../contributing/workflow.md).
- **Ports busy?** If 5432x are taken, stop other Postgres/Supabase instances, or
  change the ports in `config.toml`.

## Resource usage

The full stack is ~12 containers and can use **~2 GB+ RAM**. We trim it in
`config.toml` by disabling services this app doesn't use — `realtime`,
`edge_runtime`, and `analytics` (whose `vector` log shipper is especially heavy).
That cuts roughly **900 MB**. Re-enable any of them (`enabled = true`) if you
start using that feature.

Still heavy? A few levers:

- **Close the Studio browser tab when idle.** Studio polls `pg_meta` constantly —
  that was the top CPU/memory consumer in practice. Data access doesn't need
  Studio open; reopen <http://127.0.0.1:54323> only when you want the SQL editor.
- **`npm run db:stop`** whenever you're done — containers keep running (and
  holding RAM) until you stop them. Your data survives in a Docker volume.
- **Lower Docker Desktop's memory limit** (Settings → Resources) so the VM can't
  balloon; 4 GB is plenty for the trimmed stack.
