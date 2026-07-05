# BUILD BRIEF — Toastmasters Club Site (config-driven template)

> Feed this file to Claude Code as the project brief. Work in phases, stop for review
> at each ⏸ checkpoint, and never hardcode club-specific values anywhere outside the
> config and theme files. Ask before any irreversible action (deleting data, force-push,
> applying destructive migrations).

---

## 0. What we're building & the prime directive

A web app for a Toastmasters club that replaces a manually-maintained Google Sheet agenda.
It must be a **reusable, config-driven template** ("Model B"): any other club can copy it,
edit ONE config file + ONE theme file + drop in their own Supabase keys, and have their own
site. Our own club (CHINA Toastmasters) is just the **default config shipped with the repo** —
NOT special-cased in code, NOT a separate folder, NOT a fork.

**PRIME DIRECTIVE — config/code separation.** No club name, color, role label, address,
meeting time, officer name, or any club-specific string may appear anywhere in source code.
All of it lives in `config/club.config.json` and `config/theme.ts` (or `.css`). After each
phase, grep the codebase for hardcoded club strings (e.g. "CHINA", "Toastmasters", a hex color
literal in a component) and report any leaks. Treat a leak as a bug.

**Future-proofing.** Add a `club_id` column to every club-scoped table from the very first
migration, and write RLS so it is ready to scope by club later — even though this deployment
serves a single club today. We are NOT building multi-tenant now, but the schema must not
preclude it.

**This is a central club hub, not just an agenda tool.** The site has multiple pages:
a landing/intro page, an Officers page (with headshots), a Members page (with headshots),
the Agenda page, and join/schedule info. Build proper multi-page navigation.

**Mobile-first.** Most members view on phones. Design every screen for the phone first;
desktop is a widened version; the A4 print layout is a separate deliberate export mode
(see §5). Touch targets, readable type, and single-column flow are the default, not an
afterthought.

**Agenda renderer boundary (enables future custom layouts — do this from day one).**
All agenda *presentation* must live in ONE pure, data-driven component,
`<AgendaRenderer data={AgendaData} />`, that contains ZERO data-fetching and ZERO business
logic — it receives a fully-assembled, documented `AgendaData` object and only renders.
Define and document the `AgendaData` TypeScript type as a stable data contract. Rationale:
later, a club can ship alternate renderers (selectable via config) or, having forked the
template, replace the renderer entirely for a fully custom layout — without touching auth,
data, or backend. Keeping this boundary clean now is cheap; retrofitting it later is not.
For THIS build, ship a single renderer matching our current PDF. Do not build multiple
layouts yet — just keep the seam clean.

---

## 1. Stack & hosting

- Frontend: **React + Vite + TypeScript** (or Next.js if you judge it cleaner for the
  print/SSR needs — justify the choice). Tailwind for styling. Keep dependencies minimal.
- Backend: **Supabase** — Postgres, Auth, Storage, Row Level Security. No separate server.
- Hosting: **Cloudflare Pages** (Eric to confirm; chosen as the recommended default — see note).
  Configure deploy for Cloudflare Pages. Keep the deploy layer thin so switching to Vercel later
  is trivial (standard Vite static build output, no host-locked APIs).
- Auth method: **Both — email magic-link AND Google sign-in.** Enable both providers in Supabase
  Auth; let the user pick on the login screen.
- Secrets: Supabase URL + anon key via environment variables only. NEVER commit secrets.
  NEVER put the service_role key in any frontend-reachable code.

---

## 2. Roles & permissions (enforce in Postgres RLS, not just UI)

- **Guest (not logged in):** read-only public landing — next meeting time/date/venue, theme,
  how to join, admission fee, upcoming schedule, socials. No agenda internals beyond what a
  guest-facing flyer shows.
- **Member (logged in):** view full agenda incl. their own assignment; submit a response to
  the meeting Question/theme. CANNOT edit agenda or assignments.
- **Officer (logged in):** full CRUD on meetings, program rows, role assignments, speeches,
  awards, officer team, time-control rules, theme/question/venue, poster/QR uploads.
- **All officer-team roles get full edit rights** (President, VP Education, VP Membership,
  VP Relations, Secretary, Treasurer, Sergeant-at-Arms).
- First-officer bootstrap: provide a documented way to promote the first account to officer
  (SQL snippet or seed), since there's no officer to grant it initially.

---

## 3. Data model (SQL migrations, reviewable before applying)

Design tables to reproduce our real two-page agenda (see §5). At minimum:

- `clubs` — id, name_en, name_zh, club_no, founded_year, district, meeting_pattern,
  meeting_time, venue_zh, venue_en, admission_text, email, logo_url. (Seeded with our club;
  exists so multi-tenant is possible later.)
- `profiles` — id (=auth user), club_id, person_id (link to people), role
  enum('guest','member','officer').
- `people` — id, club_id, display_name_en, display_name_zh, headshot_url, bio, joined_date,
  is_active bool, sort_order. (Powers the Members page AND is the roster officers pick from
  when assigning roles. Officer team and role assignments reference people where possible,
  but free-text names must still be allowed for guests/visitors.)
- `meetings` — id, club_id, meeting_no, date, theme, question, notes, status
  (scheduled/no_meeting/special), attend_members, attend_guests.
- `program_rows` — id, meeting_id, sort_order, time, minutes, row_type, program_label,
  highlight bool. **This is the flexible agenda spine.** A meeting owns an ORDERED, VARIABLE-
  LENGTH list of rows. `row_type` (e.g. opening / prepared_speech / table_topics / evaluation /
  break / variety / quiz / custom) determines what extra data the row carries and how it
  renders. Officers freely ADD, REMOVE, and REORDER rows per meeting — speaker count (3 vs 4),
  matching evaluator count, presence/absence of variety session, and section ordering all vary
  week to week and must NOT be fixed. Nothing about the row list is hardcoded.
- `role_assignments` — id, program_row_id (or meeting_id for non-row roles), role_key,
  person_id (nullable) OR person_name free-text, notes. Role keys cover: TME, Receptionist,
  Timer, AhBoard, VoteCounter/VotePhoto, LE, TableTopics, GE, IE (multiple), Quiz,
  VarietySession, etc. Make the role set itself **config-driven**, not an enum baked into the
  schema, so other clubs can define different roles.
- `speeches` — id, program_row_id, slot, person_id (nullable) OR speaker_name, title,
  pathway_project_id (nullable, FK to pathway_projects — see below) OR pathway_text free-text,
  time_range, is_open bool. Supports "Still available!".
- `pathway_projects` — **STUB for now (Phase 2).** id, path_name, level, project_name,
  speech_purpose, evaluation_focus. Create the empty table + FK so speeches can reference it
  later, but for THIS build officers enter pathway/project as free text (`pathway_text`).
  Populating this dataset (Toastmasters Pathways reference data) is a separate later phase.
- `featured_block` — id, meeting_id, title, person_name, credentials (text[]), description.
  (The guest-workshop bio block on page 2.)
- `awards` — id, meeting_id (the meeting being recapped), best_speaker, best_evaluator,
  best_topics_speaker.
- `officer_team` — id, club_id, role_label, lead_person_id/lead_name,
  deputy_person_id/deputy_name, sort_order. (Powers the Officers page with headshots, via
  the linked people rows.)
- `time_control_rules` — id, club_id, category, max_minutes, green, yellow, red, bell.
  (Editable, but seeded with our standard values — see §5.)
- `theme_responses` — id, meeting_id, person_id, response_text, created_at.
- `links_socials` — id, club_id, kind (email/fb/line/ig/evoting/membership), label, url,
  qr_image_url.
- `upcoming_events` — id, club_id, date, label.
- Storage buckets: `assets` (logo, QR, posters) and `headshots` (people photos).

Write **RLS policies** matching §2 for every table, scoped by club_id where applicable.
Provide the SQL for review BEFORE applying. ⏸ **Checkpoint after schema.**

---

## 4. Config & theme files (the template's heart)

- `config/club.config.json` — ALL club-specific values: identity, meeting pattern, venue,
  admission, the **role list** (keys + display labels, EN/ZH), program-row templates, officer
  role labels, time-control defaults, social link kinds. Ship our club's real values as the
  default. Also provide `config/club.config.example.json` with placeholders + comments.
- `config/theme.ts` (or CSS variables) — palette, fonts, logo path. Derive EVERY color and
  font in the UI from here. Our defaults: Toastmasters blue + maroon/red accents, clean
  table-driven layout matching the current PDF; bilingual (Traditional Chinese + English).
- A `README.md` "Fork this for your club" section: copy config → set Supabase keys → seed →
  deploy → attach domain. Written for a moderately technical club officer.

---

## 5. The agenda output — match the real PDF (print-critical)

We provide a reference: a 2-page A4 PDF and screenshots of the current Google-Sheets agenda.
Reproduce its structure and quality as a responsive web page that ALSO prints to a clean
**2-page A4**. Key requirements:

**Page 1 (program):**
- Header: large two-tone theme title; club names 中華英語國際演講會 / CHINA Toastmasters Club,
  Taiwan (R.O.C.); Toastmasters logo; "Club No. 5844-67"; "Since 1985".
- Info bar: meeting time pattern, venue (Chinese address), admission fee, Meeting No.,
  Date (Y/M/D), Theme, Question.
- Program table: columns **Time | min. | Program | <this meeting's assignees> | <next
  meeting's assignees>** — render the current meeting and the next meeting side by side.
- Support highlighted rows (e.g. Manual Speech, Birthday/Group Photo/Intermission, General
  Evaluation) driven by the `highlight` flag.
- Footer: E-Voting QR, Membership Registration QR, "Join Us NOW!".

**Page 2 (back matter):**
- Last-meeting recap: Best Speaker / Best Evaluator / Best Topics Speaker; Attend Members /
  Attend Guests.
- Featured speaker/guest bio block (name, credential bullets, description).
- Prepared speeches list (Speaker 1/2/3, "Still available!" when open).
- Time-control rules block, seeded with:
  - Table Topics: ≤2 min — 1:00 green / 1:30 yellow / 2:00 red / 2:30 bell
  - Prepared Speech: ≤7 min — 5 green / 6 yellow / 7 red / 7:30 bell (6-min: 4/5/6/6:30)
  - Individual Eval: ≤3 min — 2 green / 2:30 yellow / 3 red / 3:30 bell
  - General/Language Eval: ≤5 min — 3 green / 4 yellow / 5 red / 5:30 bell
- Officer Team table: Role | Lead | Deputy.
- Theme wordmark; socials (Email + FB/LINE/IG QR); Upcoming Events.

**Print rules:** `@page { size: A4; margin: ~11mm }`, a dedicated print stylesheet,
`break-inside: avoid` on rows/cards, force page 2 content onto the second sheet, hide all
nav/buttons when printing, enable `print-color-adjust: exact` so fills/branding render.
The SCREEN experience is mobile-first (single column, large readable type, touch-friendly);
the A4 print is a separate deliberate export mode. Optionally add a server-side PDF export
(Supabase Edge Function + headless Chromium) as a later enhancement — start with browser
print-to-PDF. Remember: all of this rendering lives inside the isolated `<AgendaRenderer>`
described in §0.

⏸ **Checkpoint after the public agenda page renders from seed data** — Eric reviews visual
quality against the real PDF before auth/edit UI is built.

---

## 6. Officer editing UI

Form-based and friendly — NOT a raw spreadsheet, but it should feel as fast to fill as the
Google Sheet officers use today.

**Primary screen — multi-week planning view.** Officers see ALL upcoming meetings together
(mirrors the mental model of their current assignments spreadsheet, where columns are dates
and rows are roles). From here they fill in role-takers across the coming weeks at a glance,
picking people from the roster (people table) via dropdown, with free-text fallback for guests.

**Per-meeting agenda builder.** Opening a single meeting gives full control of its flexible
program: add / remove / reorder rows (drag to reorder), set each row's time, minutes, type,
label, and highlight. Adding a "Prepared Speech" row expands to capture speaker + title +
pathway/project (free text for now) + time range, and supports marking a slot "open". Speaker
count and matching evaluator count are whatever the officer makes them — nothing fixed.

Also editable: theme / question / venue / date / meeting-no; awards; featured block; officer
team; time-control rules; upcoming events; people roster (incl. headshot upload); logo/QR/
poster uploads. Saving updates Supabase; the public pages reflect changes on reload. Add a
manual "Refresh" and/or lightweight polling so an already-open page can pull updates.

---

## 7. Deliverables & order of work

Work in phases; ⏸ = stop for Eric's review.

1. Repo scaffold + README + config/theme files + Supabase client (env-based) +
   multi-page nav shell (Landing / Officers / Members / Agenda / Join). ⏸
2. SQL migrations + RLS policies (provide SQL to review). ⏸
3. Seed data = our real club (config + people roster + one sample meeting from the
   reference PDF).
4. Public pages, mobile-first: Landing, Officers (headshots), Members (headshots), and the
   Agenda page rendered via the isolated `<AgendaRenderer>` (screen view + 2-page A4 print).
   ⏸ (visual review against the real PDF).
5. Auth — enable BOTH email magic-link and Google sign-in; role gating + first-officer
   bootstrap.
6. Member view (see own assignment, submit theme response).
7. Officer editing UI — multi-week planning grid + per-meeting agenda builder + roster/
   uploads (§6).
8. Cloudflare Pages deploy config + custom-domain instructions.
9. Final pass: grep for hardcoded club strings (must be zero); confirm `<AgendaRenderer>`
   contains no fetching/business logic and the `AgendaData` contract is documented; document
   every manual step Eric must do himself (env vars, Supabase dashboard actions, DNS).

### Out of scope for this build (future phases, noted so the schema stays ready)
- Pathway/Projects reference dataset + auto-fill of speech purpose & evaluation focus
  (`pathway_projects` table exists as a stub; officers use free text for now).
- Multiple selectable agenda layouts / per-club custom renderers (the `<AgendaRenderer>`
  seam is built clean now so this is possible later without rework).
- Multi-tenant (single club today; `club_id` present throughout for later).

## 8. Constraints
- Stay within Supabase + host free tiers.
- Minimal dependencies; clear, commented code; small reviewable commits.
- Secrets never committed; service_role never frontend-reachable.
- Bilingual support (Traditional Chinese + English) throughout the UI and agenda.
- Ask before destructive or irreversible actions.
```
