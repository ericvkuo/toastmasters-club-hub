# Components reference

Shared UI building blocks in [`src/components/`](../../src/components/). Pages
compose these; the big domain component is `AgendaRenderer` (its own
[contract doc](../architecture/agenda-renderer.md)).

| Component | File | Purpose |
| --- | --- | --- |
| `Layout` | `Layout.tsx` | App shell: `<Nav/>` + routed `<Outlet/>` + `<Footer/>`. |
| `Nav` | `Nav.tsx` | Responsive nav, locale toggle, auth links (Sign in / Dashboard / Admin / Sign out). Labels are generic, not club-specific. Light sticky translucent header (blurred backdrop); active link gets an accent-color underline; locale toggle is a segmented pill; mobile menu is a light panel with 44px-tall rows. |
| `Footer` | `Footer.tsx` | Club name, club no, email — all from config. Hidden on print. Solid brand-blue bar. |
| `Logo` | `Logo.tsx` | Renders `identity.logoPath`; falls back to a text emblem if the image fails. |
| `Avatar` | `Avatar.tsx` | Headshot with initials fallback (Officers/Members); both get a hairline ring. |
| `PersonPicker` | `PersonPicker.tsx` | Roster dropdown **or** free-text; emits `{personId, personName}`. Used by planning grid, builder, officer team. Styled as a rounded, hairline-bordered control with a brand focus ring. |
| `Page` | `Page.tsx` | `PageContainer` (max-w-6xl, responsive padding) + `PageTitle` (bold brand-colored heading) layout helpers. |
| `ProtectedRoute` | `ProtectedRoute.tsx` | Role-gates a route by `minRole`; redirects guests to `/login`. The "sign-in unavailable" / "not authorized" states render as a centered heading with an amber or red notice box. |
| `AgendaRenderer` | `AgendaRenderer.tsx` | **Pure** 2-page agenda renderer. See [the contract](../architecture/agenda-renderer.md). |

## Supporting modules in `src/lib/`

| Module | Purpose |
| --- | --- |
| `config.ts` | Typed `club` config + `roleByKey`, `officerRoleByKey`, `pickLocale`. |
| `theme.ts` | `applyTheme()` injects theme CSS vars at startup. |
| `supabase.ts` | The client + `isSeedMode` flag. |
| `auth.tsx` | `AuthProvider` + `useAuth()`. |
| `i18n.tsx` | `I18nProvider` + `useLocale()` (EN/中文). |
| `useAsync.ts` | Tiny data-loading hook with `reload()` (powers Refresh buttons). |
| `types.ts` | Raw DB row shapes (mirror the schema). |

## Conventions

- Components read club values from `club` (config), never hardcode them.
- Colors come from Tailwind brand tokens (`bg-brand`, …), never hex literals.
- Anything that must disappear in print carries `data-print-hide`.
- New shared component? Add a row here. See
  [Maintaining the docs](../contributing/maintaining-docs.md).
