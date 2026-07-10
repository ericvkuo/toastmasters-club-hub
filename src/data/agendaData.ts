/**
 * AgendaData — the STABLE DATA CONTRACT between the data layer and the agenda
 * presentation layer (`<AgendaRenderer>`).
 *
 * ── Why this exists ────────────────────────────────────────────────────────
 * `<AgendaRenderer>` is a PURE, data-driven component: zero data-fetching, zero
 * business logic. It receives a fully-assembled `AgendaData` object and only
 * renders it. Everything club-specific, locale-resolved, or derived (joining
 * assignee names, applying the "open role" marker, picking EN/ZH labels) is
 * computed UPSTREAM in the assembler (`assembleAgendaData`) and baked into this
 * object as plain display strings.
 *
 * That keeps the seam clean so that later a club can:
 *   - ship an alternate renderer selected via config, or
 *   - fork the template and replace the renderer entirely,
 * without touching auth, data fetching, or the backend.
 *
 * RULE: if you find yourself reaching for the Supabase client, the club config,
 * or the active locale INSIDE the renderer, stop — that work belongs in the
 * assembler, and its result belongs in this contract.
 */

/** A single assignee cell, already resolved to a display string. */
export type AssigneeText = string

export interface AgendaHeader {
  /** Large two-tone theme title, e.g. "CHANGE IN ACTION". */
  themeTitle: string
  clubNameEn: string
  clubNameZh: string
  logoPath: string
  logoTagline: string
  clubNoLabel: string // e.g. "Club No. 0000-00"
  sinceLabel: string // e.g. "Since {founded year}"
}

export interface AgendaInfoBar {
  meetingPatternLabel: string // "Meeting Time : Every 2nd & 4th Thursday, 18:45-21:15"
  venueLabel: string // "Venue: ..."
  admissionLabel: string // "Admission Fee : ..."
  meetingNoLabel: string // "Meeting No. 1545"
  dateLabel: string // "2026-03-26"
  theme: string
  question: string
}

export interface AgendaProgramRow {
  time: string
  minutes: string
  programLabel: string
  highlight: boolean
  /** Assignees for THIS meeting (already joined into a display string). */
  currentAssignees: AssigneeText
  /** Assignees for the NEXT meeting (side-by-side column). */
  nextAssignees: AssigneeText
}

export interface AgendaProgram {
  /** Column header for the current meeting (its date). */
  currentColumnLabel: string
  /** Column header for the next meeting (its date), or "" if none. */
  nextColumnLabel: string
  rows: AgendaProgramRow[]
}

export interface AgendaRecap {
  /** e.g. "The It's a Marathon, Not a Sprint Before, 2026/3/12" */
  headingLabel: string
  bestSpeaker: string
  bestEvaluator: string
  bestTopicsSpeaker: string
  bestSessionMaster: string
  attendMembersLabel: string // "Attend Members: 12"
  attendGuestsLabel: string // "Attend Guests: 2"
}

export interface AgendaFeatured {
  /** Small eyebrow title, e.g. "The ENGAGING Present". */
  eyebrow: string
  /** e.g. "Speaker Jonathan Jou". */
  personLine: string
  credentials: string[]
  description: string
}

/**
 * One prepared speech in "The ENGAGING Present" — a speaker (member or free-text
 * guest) with the speech's purpose, plus its evaluator and the evaluator's
 * purpose. All display strings, already resolved.
 */
export interface AgendaSpeechEntry {
  slotLabel: string // "Speaker 1"
  speaker: string // resolved name, or the open-role marker
  isOpen: boolean
  project: string // e.g. "EH L3P2: The Future Belongs to Learners" ("" if none)
  speechPurpose: string
  evaluator: string // "" if none
  evaluatorPurpose: string // "" if none
}

/** The current meeting's prepared speeches, with speech + evaluator purposes. */
export interface AgendaEngagingPresent {
  title: string // "The ENGAGING Present"
  speeches: AgendaSpeechEntry[]
}

export interface AgendaPreparedSpeech {
  /** e.g. "Speaker1". */
  slotLabel: string
  /** Resolved speaker name OR the open-role marker. */
  speakerText: string
  /** True when this slot is open ("Still available!"). */
  isOpen: boolean
}

export interface AgendaTimeControlRow {
  category: string
  detail: string // "Up to 2 minutes, 1=Green, 1.5=Yellow, 2=Red, 2:30 Bell"
}

export interface AgendaOfficerRow {
  roleLabel: string
  lead: string
  deputy: string
}

export interface AgendaSocial {
  kind: string
  label: string
  url: string | null
  qrImageUrl: string | null
}

export interface AgendaUpcomingEvent {
  dateLabel: string
  label: string
}

export interface AgendaFooter {
  /** e.g. "Join Us NOW!" */
  joinCta: string
  joinBlurb: string
  /** Footer QR links shown on page 1 (e-voting, membership). */
  page1Qrs: AgendaSocial[]
}

/** The complete, render-ready agenda. */
export interface AgendaData {
  header: AgendaHeader
  infoBar: AgendaInfoBar
  program: AgendaProgram
  footer: AgendaFooter

  // ── Page 2 (back matter) ──
  recap: AgendaRecap | null
  /** "The ENGAGING Present" — this meeting's prepared speeches + purposes. */
  engagingPresent: AgendaEngagingPresent | null
  /** Optional single guest/workshop bio block (separate from the speeches). */
  featured: AgendaFeatured | null
  preparedTitle: string // "The PROMISING Future"
  preparedSpeeches: AgendaPreparedSpeech[]
  timeControlTitle: string // "What you need to know – Time Control"
  timeControl: AgendaTimeControlRow[]
  officerTeamTitle: string // "Officer Team 2025 - 2026"
  officerTeam: AgendaOfficerRow[]
  themeWordmark: string
  socialsTitle: string // "Connect with us online!"
  emailLabel: string // "Email: club@example.org"
  socials: AgendaSocial[]
  upcomingTitle: string // "Upcoming Events"
  upcomingEvents: AgendaUpcomingEvent[]
}
