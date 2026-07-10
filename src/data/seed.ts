/**
 * Local seed fixtures — the real CHINA Toastmasters data captured from the
 * reference PDF (meeting #1545 + the following meeting #1546).
 *
 * Used by the data layer when `isSeedMode` is true (no Supabase configured),
 * so the whole UI can be previewed with `npm run dev` and zero backend setup.
 * The SAME data is mirrored as SQL in supabase/seed/seed.sql for real deploys.
 *
 * NOTE: this is data-layer code, not presentation. The agenda assembler turns
 * these raw rows into the `AgendaData` contract the renderer consumes.
 */
import { club } from '@/lib/config'
import type {
  Award,
  Club,
  FeaturedBlock,
  Meeting,
  OfficerTeamRow,
  Person,
  ProgramRow,
  RoleAssignment,
  Speech,
  TimeControlRule,
  LinkSocial,
  UpcomingEvent,
} from '@/lib/types'

const CLUB_ID = club.clubId

export const seedClub: Club = {
  id: CLUB_ID,
  name_en: club.identity.nameEn,
  name_zh: club.identity.nameZh,
  club_no: club.identity.clubNo,
  founded_year: club.identity.foundedYear,
  district: club.identity.district,
  meeting_pattern: club.meeting.patternEn,
  meeting_time: club.meeting.timeRange,
  venue_zh: club.meeting.venueZh,
  venue_en: club.meeting.venueEn,
  admission_text: club.meeting.admissionEn,
  email: club.meeting.email,
  logo_url: club.identity.logoPath,
}

// ── People roster ──────────────────────────────────────────────────────────
// Source of truth: Club-Membership20260710.csv (28 paid members). Chinese names
// are not tracked yet (display_name_zh = null). headshot_url is null for
// everyone; the UI shows initials placeholders. joined_date = "Member of Club
// Since". Listed alphabetically by display name.
function person(
  id: string,
  en: string,
  sort: number,
  joinedDate: string | null,
): Person {
  return {
    id,
    club_id: CLUB_ID,
    display_name_en: en,
    display_name_zh: null,
    headshot_url: null,
    bio: null,
    joined_date: joinedDate,
    is_active: true,
    sort_order: sort,
  }
}

export const seedPeople: Person[] = [
  person('p_alex', 'Alex Wang', 1, '2025-04-01'),
  person('p_alice', 'Alice Chin', 2, '2025-03-01'),
  person('p_cindy', 'Cindy Tsai', 3, '2025-04-01'),
  person('p_debby', 'Debby Ho', 4, '2014-10-01'),
  person('p_emma', 'Emma Liu', 5, '2017-04-01'),
  person('p_eric', 'Eric Kuo', 6, '2024-05-01'),
  person('p_gary', 'Gary Tseng', 7, '2025-06-01'),
  person('p_james', 'James Lee', 8, '2022-05-01'),
  person('p_jerry', 'Jerry Hsu', 9, '2015-07-01'),
  person('p_joe', 'Joe Lin', 10, '2023-12-01'),
  person('p_john', 'John Wen', 11, '2004-10-01'),
  person('p_jude', 'Jude Wei', 12, '2021-10-01'),
  person('p_judy', 'Judy Hsu', 13, '2026-02-01'),
  person('p_karida', 'Karida Chen', 14, '2026-06-01'),
  person('p_kevin', 'Kevin Chen', 15, '2023-09-01'),
  person('p_maria', 'Maria Chen', 16, '2014-06-01'),
  person('p_mike', 'Mike Yang', 17, '1994-08-01'),
  person('p_monica', 'Monica Chiang', 18, '1999-04-01'),
  person('p_patsy', 'Patsy Wu', 19, '2021-06-01'),
  person('p_pohsin', 'Po-Hsin Huang', 20, '2025-02-01'),
  person('p_sabrinake', 'Sabrina Ke', 21, '2025-06-01'),
  person('p_sabrinalin', 'Sabrina Lin', 22, '2025-10-01'),
  person('p_sterling', 'Sterling Hsiao', 23, '2005-10-01'),
  person('p_tony', 'Tony Chen', 24, '2021-05-01'),
  person('p_trini', 'Trini Hai Hwa Ding', 25, '1995-08-01'),
  person('p_winnie', 'Winnie Lai', 26, '2025-08-01'),
  person('p_yuri', 'Yuri Chen', 27, '2023-07-01'),
  person('p_yunling', 'Yun-Ling Wang', 28, '2018-06-01'),
]

// ── Meetings ───────────────────────────────────────────────────────────────
export const MEETING_CURRENT = 'm_1545'
export const MEETING_NEXT = 'm_1546'

export const seedMeetings: Meeting[] = [
  {
    id: MEETING_CURRENT,
    club_id: CLUB_ID,
    meeting_no: 1545,
    date: '2026-03-26',
    theme: 'Think on Your Feet',
    question:
      "What's a moment in your life when you had to think on your feet, and how did it turn out?",
    notes: null,
    status: 'scheduled',
    attend_members: 12,
    attend_guests: 2,
  },
  {
    id: MEETING_NEXT,
    club_id: CLUB_ID,
    meeting_no: 1546,
    date: '2026-04-09',
    theme: null,
    question: null,
    notes: null,
    status: 'scheduled',
    attend_members: null,
    attend_guests: null,
  },
]

/**
 * The shared program spine. Each entry produces a program row in BOTH meetings
 * (same time/label/order) plus, where non-empty, a free-text role assignment in
 * the respective meeting. `current` = #1545 assignee, `next` = #1546 assignee —
 * exactly the two side-by-side columns on the PDF.
 */
interface SpineEntry {
  time: string
  minutes: string
  rowType: string
  label: string
  highlight: boolean
  current: string
  next: string
}

const SPINE: SpineEntry[] = [
  { time: '6:45', minutes: '15', rowType: 'opening', label: 'Registration and Reception', highlight: false, current: 'Alice Chin', next: 'Cindy Tsai' },
  { time: '7:03', minutes: '2', rowType: 'opening', label: 'Calling the meeting to order', highlight: false, current: 'Monica Chiang, SAA', next: 'Monica Chiang, SAA' },
  { time: '7:05', minutes: '3', rowType: 'opening', label: 'Words of welcome, guests introduction', highlight: false, current: 'Emma Liu, President', next: 'Emma Liu, President' },
  { time: '7:09', minutes: '3', rowType: 'opening', label: 'Toastmaster of the Evening', highlight: false, current: 'Monica Chiang', next: 'Debby Ho' },
  { time: '7:13', minutes: '1', rowType: 'opening', label: 'Timer', highlight: false, current: 'Cindy Tsai', next: 'Judy Hsu' },
  { time: '7:15', minutes: '1', rowType: 'opening', label: 'Ah Counter & Boardwriter', highlight: false, current: 'Sabrina Lin', next: '' },
  { time: '7:17', minutes: '1', rowType: 'opening', label: 'Vote Counter', highlight: false, current: 'Andrew Chen', next: '' },
  { time: '7:19', minutes: '1', rowType: 'prepared_speech', label: 'Manual Speech', highlight: true, current: 'Monica Chiang', next: '' },
  { time: '7:21', minutes: '40', rowType: 'table_topics', label: 'Table Topics Workshop', highlight: false, current: 'Jonathan Jou', next: 'Joe Lin, Andrew Chen' },
  { time: '8:02', minutes: '15', rowType: 'break', label: 'Birthday Celebration & Group Photo & Intermission', highlight: true, current: 'Club Officers', next: '' },
  { time: '8:18', minutes: '1', rowType: 'opening', label: 'Toastmaster of the Evening', highlight: false, current: 'Monica Chiang', next: '' },
  { time: '8:20', minutes: '15', rowType: 'table_topics', label: 'Table Topics Session', highlight: false, current: 'Eric Kuo', next: '' },
  { time: '8:36', minutes: '10', rowType: 'evaluation', label: 'Evaluation for Table Topics Session', highlight: false, current: 'Jonathan Jou', next: '' },
  { time: '8:47', minutes: '1', rowType: 'evaluation', label: 'General Evaluation', highlight: true, current: 'Mike Yang', next: 'Patsy Wu' },
  { time: '8:49', minutes: '1', rowType: 'opening', label: "Timer and Ah Counter's Report", highlight: false, current: 'Cindy Tsai & Sabrina Lin', next: '' },
  { time: '8:51', minutes: '3-5', rowType: 'quiz', label: 'Quiz Session', highlight: false, current: 'Joe Lin', next: '' },
  { time: '8:57', minutes: '3-5', rowType: 'evaluation', label: 'General Evaluation', highlight: false, current: 'Mike Yang', next: '' },
  { time: '9:03', minutes: '1', rowType: 'opening', label: 'Vote for the Best', highlight: false, current: 'Andrew Chen', next: '' },
  { time: '9:05', minutes: '5', rowType: 'opening', label: 'TME (Feedback from the guests)', highlight: false, current: 'Monica Chiang', next: '' },
  { time: '9:11', minutes: '3', rowType: 'opening', label: 'Awards, Announcements', highlight: false, current: 'Emma Liu, President', next: '' },
  { time: '9:15', minutes: '', rowType: 'opening', label: 'Meeting Adjournment', highlight: false, current: 'Emma Liu, President', next: '' },
]

function buildProgram(): {
  rows: ProgramRow[]
  assignments: RoleAssignment[]
} {
  const rows: ProgramRow[] = []
  const assignments: RoleAssignment[] = []
  SPINE.forEach((e, i) => {
    const currentRowId = `pr_cur_${i}`
    const nextRowId = `pr_next_${i}`
    rows.push({
      id: currentRowId,
      meeting_id: MEETING_CURRENT,
      sort_order: i,
      time: e.time,
      minutes: e.minutes,
      row_type: e.rowType,
      program_label: e.label,
      highlight: e.highlight,
    })
    rows.push({
      id: nextRowId,
      meeting_id: MEETING_NEXT,
      sort_order: i,
      time: e.time,
      minutes: e.minutes,
      row_type: e.rowType,
      program_label: e.label,
      highlight: e.highlight,
    })
    if (e.current) {
      assignments.push({
        id: `ra_cur_${i}`,
        club_id: CLUB_ID,
        meeting_id: MEETING_CURRENT,
        program_row_id: currentRowId,
        role_key: 'rowAssignee',
        person_id: null,
        person_name: e.current,
        notes: null,
        sort_order: 0,
      })
    }
    if (e.next) {
      assignments.push({
        id: `ra_next_${i}`,
        club_id: CLUB_ID,
        meeting_id: MEETING_NEXT,
        program_row_id: nextRowId,
        role_key: 'rowAssignee',
        person_id: null,
        person_name: e.next,
        notes: null,
        sort_order: 0,
      })
    }
  })
  return { rows, assignments }
}

const program = buildProgram()
export const seedProgramRows: ProgramRow[] = program.rows
export const seedAssignments: RoleAssignment[] = program.assignments

// ── Prepared speeches (page 2, "The PROMISING Future" → next meeting) ────────
// Attached to the next meeting's prepared_speech row (spine index 7).
const NEXT_SPEECH_ROW = 'pr_next_7'
// Demo speakers kept as free text (person_id null) so this sample meeting does
// not depend on specific roster rows.
export const seedSpeeches: Speech[] = [
  { id: 's1', program_row_id: NEXT_SPEECH_ROW, slot: 1, person_id: null, speaker_name: 'Joe Lin', title: null, pathway_project_id: null, pathway_text: null, time_range: null, is_open: false },
  { id: 's2', program_row_id: NEXT_SPEECH_ROW, slot: 2, person_id: null, speaker_name: 'Andrew Chen', title: null, pathway_project_id: null, pathway_text: null, time_range: null, is_open: false },
  { id: 's3', program_row_id: NEXT_SPEECH_ROW, slot: 3, person_id: null, speaker_name: null, title: null, pathway_project_id: null, pathway_text: null, time_range: null, is_open: true },
]

// ── Featured block (page 2) ──────────────────────────────────────────────────
export const seedFeatured: FeaturedBlock[] = [
  {
    id: 'fb_1545',
    meeting_id: MEETING_CURRENT,
    title: 'The ENGAGING Present|Speaker Jonathan Jou',
    person_name: 'Jonathan Jou',
    credentials: [
      '2024-2026 Prestige Toastmasters President',
      '2024-2025 District 67 International Speech Contest 2nd place',
      '2021-2022 Area Director M2',
    ],
    description:
      'Event features\nJonathan will give immediate feedback and suggestions to all the Table topics speakers at the end of the Table Topic Session. Don’t miss this golden opportunity to sharpen your table topics skills! Bring your friends here to learn in a supportive atmosphere!',
  },
]

// ── Awards / recap (page 2) ──────────────────────────────────────────────────
export const seedAwards: Award[] = [
  {
    id: 'aw_1545',
    meeting_id: MEETING_CURRENT,
    best_speaker: 'Kirs Jou (GTD)',
    best_evaluator: 'Emma Liu',
    best_topics_speaker: 'All',
    best_session_master: 'Cindy Tsai',
    recap_heading: "The It's a Marathon, Not a Sprint Before, 2026/3/12",
  },
]

// ── Officer team (page 2 + Officers page) ────────────────────────────────────
function officer(
  id: string,
  roleKey: string,
  roleLabel: string,
  leadId: string | null,
  leadName: string,
  deputyId: string | null,
  deputyName: string,
  sort: number,
): OfficerTeamRow {
  return {
    id,
    club_id: CLUB_ID,
    role_label: roleLabel,
    role_key: roleKey,
    lead_person_id: leadId,
    lead_name: leadName,
    deputy_person_id: deputyId,
    deputy_name: deputyName,
    sort_order: sort,
  }
}

// Officer team 2026 (from Club-Membership20260710.csv "Current Position").
export const seedOfficerTeam: OfficerTeamRow[] = [
  officer('ot_1', 'president', 'President', 'p_eric', 'Eric Kuo', null, '', 1),
  officer('ot_2', 'vpe', 'Vice President Education', 'p_emma', 'Emma Liu', 'p_judy', 'Judy Hsu', 2),
  officer('ot_3', 'vpm', 'Vice President Membership', 'p_winnie', 'Winnie Lai', 'p_sabrinake', 'Sabrina Ke', 3),
  officer('ot_4', 'vpr', 'Vice President Public Relations', 'p_cindy', 'Cindy Tsai', null, '', 4),
  officer('ot_5', 'secretary', 'Secretary', 'p_john', 'John Wen', null, '', 5),
  officer('ot_6', 'treasurer', 'Treasurer', 'p_tony', 'Tony Chen', null, '', 6),
  officer('ot_7', 'saa', 'Sergeant at Arms', 'p_sabrinalin', 'Sabrina Lin', 'p_joe', 'Joe Lin', 7),
]

// ── Time control rules (seeded from config defaults) ─────────────────────────
export const seedTimeControl: TimeControlRule[] = club.timeControlDefaults.map(
  (t, i) => ({
    id: `tc_${i}`,
    club_id: CLUB_ID,
    category: t.category,
    category_zh: t.categoryZh ?? null,
    max_minutes: t.maxLabel,
    green: t.green,
    yellow: t.yellow,
    red: t.red,
    bell: t.bell,
    note: t.note ?? null,
    sort_order: i,
  }),
)

// ── Socials / links (footers + Join page) ────────────────────────────────────
export const seedSocials: LinkSocial[] = [
  { id: 'ls_evoting', club_id: CLUB_ID, kind: 'evoting', label: 'E-Voting', url: null, qr_image_url: null, sort_order: 1 },
  { id: 'ls_membership', club_id: CLUB_ID, kind: 'membership', label: 'Membership Registration', url: null, qr_image_url: null, sort_order: 2 },
  { id: 'ls_email', club_id: CLUB_ID, kind: 'email', label: club.meeting.email, url: `mailto:${club.meeting.email}`, qr_image_url: null, sort_order: 3 },
  { id: 'ls_fb', club_id: CLUB_ID, kind: 'fb', label: 'Facebook', url: null, qr_image_url: null, sort_order: 4 },
  { id: 'ls_line', club_id: CLUB_ID, kind: 'line', label: 'LINE', url: null, qr_image_url: null, sort_order: 5 },
  { id: 'ls_ig', club_id: CLUB_ID, kind: 'ig', label: 'Instagram', url: null, qr_image_url: null, sort_order: 6 },
]

// ── Upcoming events (page 2 + Landing) ───────────────────────────────────────
export const seedUpcoming: UpcomingEvent[] = [
  { id: 'ue_1', club_id: CLUB_ID, date: '2026-04-25', label: '2026/04/25-26 Annual Conference' },
]
