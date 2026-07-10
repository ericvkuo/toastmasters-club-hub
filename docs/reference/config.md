# Config reference

Every field in [`config/club.config.json`](../../config/club.config.json). This
file holds **all** club-specific values (the [prime directive](../overview.md)).
The typed shape is `ClubConfig` in
[`src/lib/config.ts`](../../src/lib/config.ts); a placeholder template is
[`config/club.config.example.json`](../../config/club.config.example.json).

> After editing, run `npm run build` (types validate the shape) and
> `npm run lint:club-strings`.

## Top-level

| Field | Type | Purpose |
| --- | --- | --- |
| `configVersion` | number | Schema version of this config file. |
| `clubId` | string | Stable slug; **must match** `clubs.id` you seed in Supabase. |
| `openRoleMarker` | string | Text shown for an unfilled slot (e.g. `Still available!`). |

## `identity`

| Field | Type | Used where |
| --- | --- | --- |
| `nameEn` / `nameZh` | string | Header, footer, agenda. ZH may be `""`. |
| `shortNameEn` / `shortNameZh` | string | Nav, document title. |
| `clubNo` | string | "Club No. ####-##". |
| `district` | string | District number. |
| `foundedYear` | number | Founding year. |
| `sinceLabel` | string | e.g. `Since 1985`. |
| `campaignWordmark` | string | The big two-tone agenda title (a season slogan). Falls back to the meeting theme if empty. |
| `logoPath` | string | Path under `/public` to the logo image. |
| `logoTagline` | string | Small text under the logo. |

## `meeting`

| Field | Type | Notes |
| --- | --- | --- |
| `patternEn` / `patternZh` | string | Meeting cadence + time. |
| `timeRange` | string | e.g. `18:45-21:15`. |
| `venueEn` / `venueZh` | string | Address. |
| `admissionEn` / `admissionZh` | string | Fee text. |
| `email` | string | Club contact email. |

## `i18n`

| Field | Type | Notes |
| --- | --- | --- |
| `defaultLocale` | string | One of `locales`. |
| `locales` | string[] | Enabled locales (e.g. `["en","zh"]`). Toggle hides if `< 2`. |
| `localeLabels` | object | Map locale → button label, e.g. `{ "en": "EN" }`. |

## `ui`

| Field | Type | Notes |
| --- | --- | --- |
| `joinCtaEn` / `joinCtaZh` | string | "Join Us NOW!" CTA. |
| `joinBlurbEn` / `joinBlurbZh` | string | Supporting line. |

## `auth`

Which sign-in methods the login screen offers.

| Field | Type | Notes |
| --- | --- | --- |
| `emailMagicLink` | boolean | Show the email magic-link form (default `true`). |
| `googleSignIn` | boolean | Show the "Continue with Google" button. Keep `false` until the Google provider is configured in Supabase, or users hit an error. |

## `roles[]` — the meeting role set

The club's roles. **Config-driven, not a DB enum**, so each club defines its own.

| Field | Type | Notes |
| --- | --- | --- |
| `key` | string | Stored value (DB `role_assignments.role_key`). |
| `labelEn` / `labelZh` | string | Display labels. |
| `scope` | `"meeting"` \| `"row"` | `meeting` = one per meeting (planning grid rows); `row` = per program row. |
| `multiple` | boolean? | `true` for roles like speakers/evaluators that repeat. |

Looked up via `roleByKey(key)`.

## `programRowTypes[]`

Allowed `program_rows.row_type` values and how they read in the builder.

| Field | Type | Notes |
| --- | --- | --- |
| `key` | string | Stored value (e.g. `prepared_speech`). |
| `labelEn` / `labelZh` | string | Builder dropdown labels. |

`prepared_speech` is special: rows of this type expose the speaker-slot editor.

## `programRowTemplate[]`

Default rows pre-filled when an officer creates a new meeting (`createMeeting`).
Officers freely add/remove/reorder afterwards.

| Field | Type |
| --- | --- |
| `time` | string |
| `minutes` | string |
| `rowType` | string (a `programRowTypes` key) |
| `programLabel` | string |
| `highlight` | boolean |

## `officerRoles[]`

The officer team rows for the Officers page / agenda page-2 table.

| Field | Type | Notes |
| --- | --- | --- |
| `key` | string | e.g. `president`. |
| `labelEn` / `labelZh` | string | Role label. |
| `hasDeputy` | boolean | Whether a deputy slot applies. |

## `timeControlDefaults[]`

Seeds the editable time-control rules block.

| Field | Type | Notes |
| --- | --- | --- |
| `category` / `categoryZh` | string | e.g. `Table Topics`. |
| `maxLabel` | string | e.g. `Up to 2 minutes`. |
| `green` / `yellow` / `red` / `bell` | string | Threshold times. |
| `note` | string? | Extra note (e.g. 6-minute variant). |

## `socialKinds[]`

Which link/social kinds the footer and Join page may show.

| Field | Type | Notes |
| --- | --- | --- |
| `kind` | string | `email` \| `fb` \| `line` \| `ig` \| `evoting` \| `membership` \| … |
| `labelEn` / `labelZh` | string | Display labels. |

> `evoting` + `membership` render as page-1 agenda QRs; `fb`/`line`/`ig` render
> as page-2 QRs. The actual URLs/QR images live in the `links_socials` table
> (editable by officers), not in config.

## Theme

Colors and fonts are **not** in this JSON — they live in
[`config/theme.ts`](../../config/theme.ts). See
[Config & theme system](../architecture/config-and-theme.md).

| Theme key | Token | Default |
| --- | --- | --- |
| `colors.brand` | `bg-brand` | `#004165` |
| `colors.brandAccent` | `text-brand-accent` | `#A6093D` |
| `colors.brandHighlight` | `bg-brand-highlight` | `#9fc1e8` |
| `colors.surfaceMuted` | `bg-surface-muted` | `#f3f5f9` — app/page background behind cards |
| `colors.tableHead` | `bg-table-head` | `#5b8fc7` |
| `colors.tableZebra` | `bg-table-zebra` | `#dfe7f3` |
| `colors.brandInk` / `brandSurface` / `brandMuted` | ink/surface/muted | — |
| `fonts.heading` / `fonts.body` | `font-heading` / `font-body` | Inter (self-hosted under `public/fonts/`) + system sans + CJK fallback |

> Colors must be 6-digit hex (`#rrggbb`) — `themeToCssVars()` derives an rgb
> channel triplet from each one so Tailwind opacity modifiers (`bg-brand/10`, …)
> work. See [Config & theme system](../architecture/config-and-theme.md).
