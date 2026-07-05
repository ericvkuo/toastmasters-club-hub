# Officer handbook

How to run the club hub day to day, once you're signed in as an officer. This is
the end-user guide for the admin UI at `/admin`. (Requires a configured backend —
see [Supabase setup](./supabase-setup.md).)

The admin area has five tabs. See [Routes](../reference/routes.md) for the map.

## Plan roles across weeks — `/admin/planning`

The **Planning Grid** mirrors your assignments spreadsheet: rows are
meeting-scope roles (TME, Timer, etc., from your config), columns are the next
several meetings. Pick a person from the roster dropdown, or choose **Free text…**
for a guest/visitor. **Changes save automatically.**

> Per-row roles (prepared speakers, individual evaluators) are set inside each
> meeting's builder, not here.

## Build a meeting — `/admin/meetings` → Edit

1. **Create**: `/admin/meetings` → **New meeting**. It is pre-filled with your
   `programRowTemplate` and opens the builder.
2. **Meeting details**: edit number, date, theme, question, status, attendance.
   Fields save when you click away (on blur).
3. **Program rows** — the flexible spine:
   - Edit time, minutes, label, and type per row.
   - **Highlight** a row (blue fill) with the checkbox.
   - **Move up / Move down** to reorder.
   - **Delete row** to remove; **+ Add program row** to append.
   - Set a row's type to **Prepared Speech** to reveal speaker slots (name,
     title, pathway free-text, time range, "open" toggle). Add as many slots as
     you need.
   - The right-hand person picker on each row sets that row's assignee (the
     agenda's current-meeting column).
4. **Recap / Awards**: best speaker/evaluator/topics/session master + recap
   heading.
5. **Featured block**: title in `Eyebrow|Person line` form, credentials (one per
   line), description.

Speaker count, evaluator count, and section order are entirely up to you —
nothing is fixed.

## Manage the roster — `/admin/roster`

Add people, edit names (EN/中文) and bios, toggle **Active**, set sort order, and
**Upload** a headshot. The roster powers the Members page and every role
pick-list.

## Club-wide settings — `/admin/club`

- **Officer Team** — roles, lead, deputy (pick from roster or free text).
- **Time Control Rules** — edit the thresholds shown on agenda page 2.
- **Socials & QR Codes** — labels, URLs, and **Upload QR** images
  (E-Voting/Membership show on page 1; FB/LINE/IG on page 2).
- **Upcoming Events** — add/edit/delete.
- **Logo & Poster Uploads** — upload shared assets; copy the returned URL into
  config or where needed.

## Publish & share the agenda

Open `/agenda`, pick the meeting, and click **Print / Save PDF** for the clean
2-page A4. Public pages reflect your edits on reload; the agenda page has a
**Refresh** button to pull updates without a full reload.

## Promote another officer

Either run an SQL update on `profiles.role` (see
[bootstrap script](../../supabase/bootstrap_first_officer.sql) for the pattern),
or — if you've extended the UI for it — from the roster/profile screen.
