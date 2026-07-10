# Deploy to Cloudflare Pages

The app is a standard static Vite build, so the host layer is thin — switching to
Vercel/Netlify later is trivial (same `dist/` output, no host-locked APIs).

## 1. Push to Git

Push the repo to GitHub or GitLab.

## 2. Create the Pages project

Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → connect
your repo.

## 3. Build settings

| Setting | Value |
| --- | --- |
| Framework preset | None / Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |

## 4. Environment variables

Settings → Environment variables. Add for **Production** (and **Preview**):

```
VITE_SUPABASE_URL      = https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY = <sb_publishable_... key>
```

> Only the publishable key (`sb_publishable_...`). Never the secret key (`sb_secret_...`).

If you omit these, the deployed site runs in seed-preview mode (sample data, no
auth) — useful for a first smoke test.

## 5. Deploy

Trigger a deployment. Two files in `public/` handle hosting concerns:

- [`public/_redirects`](../../public/_redirects) — SPA fallback so deep links
  (`/agenda`, `/admin/...`) and refreshes resolve to `index.html`.
- [`public/_headers`](../../public/_headers) — long-cache hashed assets, no-cache
  `index.html`.

## 6. Custom domain

1. Pages project → **Custom domains** → add your domain; follow the DNS
   instructions (one-click if the domain is already on Cloudflare, else a CNAME).
2. After it's live, update Supabase **Site URL** / redirect URLs (Authentication →
   URL Configuration) to the custom domain so sign-in returns to it.

## Switching hosts later

Any static host works: build with `npm run build`, serve `dist/`, and replicate
the SPA fallback (every host has an equivalent of `_redirects`). Set the two
`VITE_*` env vars at build time.
