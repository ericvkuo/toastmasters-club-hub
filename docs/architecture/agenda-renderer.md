# The Agenda renderer contract

This is the most important architectural boundary in the project. Read it before
touching anything under the agenda.

## The rule

All agenda **presentation** lives in one pure, data-driven component,
[`src/components/AgendaRenderer.tsx`](../../src/components/AgendaRenderer.tsx). It:

- receives a fully-assembled `AgendaData` object and **only renders it**;
- contains **zero** data-fetching and **zero** business logic;
- does **not** import the Supabase client, the club config, the active locale, or
  the data layer.

If you reach for any of those inside the renderer, stop — that work belongs in
the [assembler](./data-layer.md#the-assembler-assembleagendats), and its result
belongs in the [`AgendaData`](../../src/data/agendaData.ts) contract.

## Why this seam exists

Keeping presentation isolated behind a stable data contract means a club can
later:

- ship an **alternate renderer** selected via config, or
- **fork** the template and replace the renderer entirely for a fully custom
  layout,

…without touching auth, data fetching, or the backend. Keeping the seam clean now
is cheap; retrofitting it later is not. For *this* build there is a single
renderer matching the reference PDF — we do not build multiple layouts yet, we
just keep the seam clean.

## The contract: `AgendaData`

Defined and documented in
[`src/data/agendaData.ts`](../../src/data/agendaData.ts). It is a tree of plain,
**display-ready strings** — every value is already locale-resolved and formatted
upstream, so the renderer never makes a decision.

Top-level shape (see the source for full field docs):

```
AgendaData
├─ header          themeTitle, club names, logo, clubNoLabel, sinceLabel
├─ infoBar         meetingPatternLabel, venueLabel, admissionLabel,
│                  meetingNoLabel, dateLabel, theme, question
├─ program         currentColumnLabel, nextColumnLabel, rows[]
│                    each row: time, minutes, programLabel, highlight,
│                    currentAssignees, nextAssignees   (already-joined strings)
├─ footer          joinCta, joinBlurb, page1Qrs[]
├─ recap           heading, best*, attend* labels        (page 2)
├─ engagingPresent title + speeches[] (slotLabel, speaker, isOpen, project,
│                    speechPurpose, evaluator, evaluatorPurpose) — this
│                    meeting's prepared speeches; variable count
├─ featured        eyebrow, personLine, credentials[], description  (optional
│                    standalone guest/workshop block; null when unused)
├─ preparedTitle / preparedSpeeches[]   slotLabel, speakerText, isOpen
│                    ("The PROMISING Future" — NEXT meeting teaser)
├─ timeControl[]   category, detail
├─ officerTeam[]   roleLabel, lead, deputy
├─ themeWordmark
├─ socials[] / emailLabel / socialsTitle
└─ upcomingEvents[]
```

### Two-page A4 mapping

- **Page 1** (`PageOne`): `header`, `infoBar`, `program` table (Time · min. ·
  Program · current-meeting column · next-meeting column), `footer` QRs + CTA.
- **Page 2** (`PageTwo`): `recap`, `featured`, prepared speeches, `timeControl`,
  `officerTeam`, `themeWordmark`, `socials`, `upcomingEvents`.

## Screen vs. print

- **Screen** is mobile-first: [`Agenda.tsx`](../../src/pages/Agenda.tsx) wraps
  `<AgendaRenderer>` in a `div.agenda-screen-scale` styled as a "paper" sheet
  (`shadow-xl ring-1 ring-black/10`) — the class was previously defined only in
  CSS and is now attached to this wrapper. The wide program table scrolls
  horizontally on phones.
- **Print** is a deliberate export mode driven by `src/index.css`:
  `@page { size: A4; margin: 11mm }`, `[data-print-hide]` removes nav/buttons,
  `.print-page` forces the page break, `break-inside: avoid` protects rows/cards,
  `print-color-adjust: exact` keeps the brand fills, and `html` drops to
  `font-size: 14.5px` so each rem-sized agenda page fits one A4 sheet (the
  printable area is narrower than the 820px screen design). The Agenda page
  wrapper adds `print:bg-white` / `print:py-0`, and the "paper" sheet drops its
  shadow/ring (`print:shadow-none print:ring-0`). The **Print / Save PDF**
  button calls `window.print()`; verified in Chrome's print-to-PDF as exactly
  2 A4 pages matching the reference.

## Changing the agenda

| You want to… | Change… | Not… |
| --- | --- | --- |
| add a new field to show | `agendaData.ts` (contract) + `assembleAgenda.ts` (populate) + `AgendaRenderer.tsx` (display) | the renderer alone |
| change how a value is computed/joined | `assembleAgenda.ts` | the renderer |
| change visual layout/styling | `AgendaRenderer.tsx` + `index.css` (print) | the contract |
| add a club-specific label | `config/` first, then assembler | hardcode in renderer |

Always update [`agendaData.ts`](../../src/data/agendaData.ts) doc comments when
the contract changes — it is part of the contract.

## Verifying purity

`grep -nE "supabase|/api|/admin|club\.|useLocale|pickLocale|assemble|seed" src/components/AgendaRenderer.tsx`
should match only the doc comment. The component should import only the
`AgendaData` type.

## Related
- [Data layer](./data-layer.md) — where the contract is produced.
- [Code conventions](../contributing/code-conventions.md).
