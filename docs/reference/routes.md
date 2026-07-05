# Routes & pages

Routing is defined in [`src/App.tsx`](../../src/App.tsx) (React Router). All
routes render inside [`Layout`](../../src/components/Layout.tsx) (Nav + Footer).

## Public routes

| Path | Page | What it shows |
| --- | --- | --- |
| `/` | [`Landing`](../../src/pages/Landing.tsx) | Hero, next-meeting card, when/where, upcoming events. |
| `/agenda` | [`Agenda`](../../src/pages/Agenda.tsx) | Meeting picker, **Print/Save PDF**, Refresh, the `<AgendaRenderer>`. |
| `/officers` | [`Officers`](../../src/pages/Officers.tsx) | Officer team cards with headshots (lead + deputy). |
| `/members` | [`Members`](../../src/pages/Members.tsx) | Member grid with headshots + bios. |
| `/join` | [`Join`](../../src/pages/Join.tsx) | Meeting time/venue/admission, contact, socials. |
| `/login` | [`Login`](../../src/pages/Login.tsx) | Google + email magic-link sign-in. |

## Member route (min role: member)

| Path | Page | What it shows |
| --- | --- | --- |
| `/me` | [`Member`](../../src/pages/Member.tsx) | The member's upcoming assignments + theme-question response form. |

## Officer admin routes (min role: officer)

All nested under [`AdminLayout`](../../src/pages/admin/AdminLayout.tsx) (tabbed).

| Path | Page | What it does |
| --- | --- | --- |
| `/admin` | [`AdminHome`](../../src/pages/admin/AdminHome.tsx) | Overview cards. |
| `/admin/planning` | [`PlanningGrid`](../../src/pages/admin/PlanningGrid.tsx) | Multi-week grid: meeting-scope roles × upcoming meetings; auto-saves. |
| `/admin/meetings` | [`MeetingsList`](../../src/pages/admin/MeetingsList.tsx) | Create/select/delete meetings (new = pre-filled from template). |
| `/admin/meetings/:id` | [`MeetingBuilder`](../../src/pages/admin/MeetingBuilder.tsx) | Per-meeting: meta, program rows (add/remove/reorder), speeches, awards, featured. |
| `/admin/roster` | [`Roster`](../../src/pages/admin/Roster.tsx) | People CRUD + headshot upload. |
| `/admin/club` | [`ClubSettings`](../../src/pages/admin/ClubSettings.tsx) | Officer team, time control, socials/QRs, upcoming, asset uploads. |

`*` (any other path) → [`NotFound`](../../src/pages/NotFound.tsx).

## Gating

Member/officer routes are wrapped in
[`ProtectedRoute`](../../src/components/ProtectedRoute.tsx) with a `minRole`. In
preview/seed mode (no backend) these render a "sign-in unavailable" notice. See
[Auth & roles](../architecture/auth-and-roles.md).

## SPA hosting note

`public/_redirects` rewrites all paths to `index.html` so deep links / refreshes
work on Cloudflare Pages. See [Deploy](../guides/deploy-cloudflare.md).
