# Quick start

Run the app locally in **preview mode** — no backend, no accounts, just the full
UI on sample data. Takes ~2 minutes.

## Prerequisites
- Node.js ≥ 20 and npm.

## Steps

```bash
git clone <your-repo-url>
cd toastmasters-club-hub
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## What you can do in preview mode

Because no Supabase keys are configured, the app runs in
[seed mode](../architecture/data-layer.md#seed-mode-vs-supabase-mode) using
fixtures from `src/data/seed.ts`:

- Browse **Home, Agenda, Officers, Members, Join**.
- On **Agenda**, click **Print / Save PDF** to see the clean 2-page A4 export.
- Toggle **EN / 中文** in the nav.

Auth and officer editing are **disabled** in preview mode (member/officer pages
show a "sign-in unavailable" notice). To enable them, connect a real backend —
see [Supabase setup](./supabase-setup.md).

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build + type-check. |
| `npm run preview` | Serve the production build. |
| `npm run lint:club-strings` | Verify no club value is hardcoded. |

See [Scripts](../reference/scripts.md) for all of them.

## Next
- Make it your club's site → [Fork this for your club](./fork-for-your-club.md).
- Understand the structure → [Architecture overview](../architecture/overview.md).
