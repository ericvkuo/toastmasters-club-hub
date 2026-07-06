# Config & theme system

This is the template's heart: the mechanism that keeps all club-specific values
out of code so the repo is reusable by any club.

## Two files hold everything club-specific

| File | Holds | Read in code via |
| --- | --- | --- |
| [`config/club.config.json`](../../config/club.config.json) | identity, meeting info, roles, program template, officer roles, time-control defaults, socials, i18n | `src/lib/config.ts` |
| [`config/theme.ts`](../../config/theme.ts) | every color + font | `src/lib/theme.ts` |

A third file, [`config/club.config.example.json`](../../config/club.config.example.json),
is the annotated template a new club copies from.

For the exhaustive field list, see the [Config reference](../reference/config.md).

## How config reaches the UI

```
config/club.config.json ──import──► src/lib/config.ts ──► `club` object + helpers
                                                          (roleByKey, officerRoleByKey, pickLocale)
```

`lib/config.ts` casts the JSON to the typed `ClubConfig` interface and exports a
single `club` object. Components read fields off `club` (e.g.
`club.identity.nameEn`). They must never inline a club string.

Helper functions:
- `roleByKey(key)` / `officerRoleByKey(key)` — look up a role definition.
- `pickLocale(locale, en, zh)` — choose the EN or ZH variant, falling back to EN.

## How theme reaches the UI (the CSS-variable bridge)

Tailwind cannot read a `.ts` file at build time, so we bridge through CSS custom
properties:

```
config/theme.ts ──► lib/theme.ts#applyTheme() ──► document.documentElement.style
   (hex values)        (runs once at startup)        --tm-brand: #004165;
                                                       --tm-brand-rgb: 0 65 101; …
                                                            │
            tailwind.config.js maps  bg-brand → rgb(var(--tm-brand-rgb) / <alpha-value>)
```

1. `theme.ts` defines the palette as named hex values. Colors **must** be
   6-digit hex (`#rrggbb`): `themeToCssVars()` also derives a `--tm-<name>-rgb`
   channel triplet (e.g. `0 65 101`) from each one via a hex→rgb helper.
2. `applyTheme()` (called in `main.tsx`) injects both the hex value and its
   `-rgb` triplet as `--tm-*` variables.
3. `tailwind.config.js` maps semantic tokens (`brand`, `brand-accent`,
   `table-head`, …) to `rgb(var(--tm-<name>-rgb) / <alpha-value>)`, so Tailwind
   opacity modifiers work with theme colors (`bg-brand/10`, `ring-brand-accent/25`, …).
4. Components use the tokens: `className="bg-brand/10 text-brand"`.

**Result:** to re-skin for another club you edit only `theme.ts`. No component
changes. No hex literal lives outside `theme.ts`.

A few base styles in [`src/index.css`](../../src/index.css) read the `--tm-*`
variables directly rather than through a Tailwind token — e.g. the `body`
background (`var(--tm-surface-muted)`, the app/page background behind cards)
and the global `:focus-visible` ring (`var(--tm-brand)`).

## Fonts

`fonts.heading` / `fonts.body` name **Inter** first, then system fallbacks
(`-apple-system`, `Helvetica Neue`, `PingFang TC`, `Microsoft JhengHei`) for
CJK text, since Inter has no CJK glyphs.

Inter is self-hosted, not loaded from a CDN: `public/fonts/inter-latin.woff2`
and `inter-latin-ext.woff2` are a variable font (weights 400–800, Latin
subsets, OFL-licensed), registered via `@font-face` + `unicode-range` in
[`src/index.css`](../../src/index.css). Latin text renders in Inter; CJK text
falls through to the system fonts in the same stack. This keeps the app
usable offline with no third-party font request.

## The prime directive, enforced

`npm run lint:club-strings` (script at
[`scripts/check-club-strings.mjs`](../../scripts/check-club-strings.mjs)) scans
`src/` for club-specific tokens (e.g. `CHINA`, the club number, the venue) and
brand hex literals. It exits non-zero on any hit, so it can gate CI.

**Exception:** `src/data/seed.ts` is allowed to contain real club data — it is
the local preview *fixture*, the code equivalent of a database seed (it mirrors
`supabase/seed/seed.sql`). It is explicitly allow-listed in the script.

### Why comments matter too

The checker scans comments as well as code, so even illustrative examples in
comments must use generic placeholders (e.g. `Club No. 0000-00`, not a real club
number). This keeps the rule unambiguous.

## Adding a new club-specific value (the pattern)

When a feature needs a new club-specific value:

1. Add the field to `config/club.config.json` **and**
   `config/club.config.example.json` (with a `"// field": "..."` comment).
2. Add it to the `ClubConfig` interface in `src/lib/config.ts`.
3. Read it in the component via the `club` object.
4. Document it in the [Config reference](../reference/config.md).
5. Run `npm run lint:club-strings` to confirm no hardcoding.

> Worked example: the big two-tone agenda title is a club campaign wordmark.
> It became `identity.campaignWordmark` in config (not a hardcoded string and
> not the per-meeting theme). The assembler reads it; the renderer just displays
> it.

## Related
- [Config reference](../reference/config.md) — every field.
- [Code conventions](../contributing/code-conventions.md) — the invariants.
