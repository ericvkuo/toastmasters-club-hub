/**
 * Database row shapes — mirror the Supabase schema (supabase/migrations).
 * These are the RAW domain objects the data layer fetches; the agenda assembler
 * turns them into the render-ready `AgendaData` contract.
 */

export type Role = 'guest' | 'member' | 'officer'
export type MeetingStatus = 'scheduled' | 'no_meeting' | 'special'

export interface Person {
  id: string
  club_id: string
  display_name_en: string
  display_name_zh: string | null
  headshot_url: string | null
  bio: string | null
  joined_date: string | null
  is_active: boolean
  sort_order: number
  /** Sign-in allowlist (0005): matched to the auth email to grant membership. */
  email: string | null
}

export interface Meeting {
  id: string
  club_id: string
  meeting_no: number
  date: string // ISO date
  theme: string | null
  question: string | null
  notes: string | null
  status: MeetingStatus
  attend_members: number | null
  attend_guests: number | null
}

export interface ProgramRow {
  id: string
  meeting_id: string
  sort_order: number
  time: string | null
  minutes: string | null
  row_type: string
  program_label: string
  highlight: boolean
}

export interface RoleAssignment {
  id: string
  club_id: string
  meeting_id: string
  program_row_id: string | null
  role_key: string
  person_id: string | null
  person_name: string | null
  notes: string | null
  sort_order: number
}

export interface Speech {
  id: string
  program_row_id: string
  slot: number
  person_id: string | null
  speaker_name: string | null
  title: string | null
  pathway_project_id: string | null
  pathway_text: string | null
  time_range: string | null
  is_open: boolean
  // "The ENGAGING Present" fields (0004): speech purpose + evaluator + purpose.
  speech_purpose: string | null
  evaluator_person_id: string | null
  evaluator_name: string | null
  evaluator_purpose: string | null
}

export interface FeaturedBlock {
  id: string
  meeting_id: string
  title: string
  person_name: string | null
  credentials: string[] | null
  description: string | null
}

export interface Award {
  id: string
  meeting_id: string
  best_speaker: string | null
  best_evaluator: string | null
  best_topics_speaker: string | null
  best_session_master: string | null
  recap_heading: string | null
}

export interface OfficerTeamRow {
  id: string
  club_id: string
  role_label: string
  role_key: string | null
  lead_person_id: string | null
  lead_name: string | null
  deputy_person_id: string | null
  deputy_name: string | null
  sort_order: number
}

export interface TimeControlRule {
  id: string
  club_id: string
  category: string
  category_zh: string | null
  max_minutes: string | null
  green: string | null
  yellow: string | null
  red: string | null
  bell: string | null
  note: string | null
  sort_order: number
}

export interface LinkSocial {
  id: string
  club_id: string
  kind: string
  label: string | null
  url: string | null
  qr_image_url: string | null
  sort_order: number
}

export interface UpcomingEvent {
  id: string
  club_id: string
  date: string
  label: string
}

export interface ThemeResponse {
  id: string
  club_id: string
  meeting_id: string
  person_id: string | null
  author_id: string
  response_text: string
  created_at: string
}

export interface Club {
  id: string
  name_en: string
  name_zh: string | null
  club_no: string | null
  founded_year: number | null
  district: string | null
  meeting_pattern: string | null
  meeting_time: string | null
  venue_zh: string | null
  venue_en: string | null
  admission_text: string | null
  email: string | null
  logo_url: string | null
}

/** A meeting plus all of its related rows — the unit the agenda assembler needs. */
export interface MeetingBundle {
  meeting: Meeting
  programRows: ProgramRow[]
  assignments: RoleAssignment[]
  speeches: Speech[]
  featured: FeaturedBlock | null
  award: Award | null
}
