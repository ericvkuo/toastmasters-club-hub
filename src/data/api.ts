/**
 * Data access layer. ONE module the pages call; it hides whether data comes
 * from Supabase or local seed fixtures (`isSeedMode`). Pages never import the
 * Supabase client or the seed file directly.
 */
import { isSeedMode, supabase } from '@/lib/supabase'
import { club, type Locale } from '@/lib/config'
import type {
  Award,
  Club,
  FeaturedBlock,
  LinkSocial,
  Meeting,
  MeetingBundle,
  OfficerTeamRow,
  Person,
  ProgramRow,
  RoleAssignment,
  Speech,
  TimeControlRule,
  UpcomingEvent,
} from '@/lib/types'
import { assembleAgenda } from './assembleAgenda'
import type { AgendaData } from './agendaData'
import * as seed from './seed'

const CLUB_ID = club.clubId

function peopleMap(people: Person[]): Record<string, Person> {
  const m: Record<string, Person> = {}
  for (const p of people) m[p.id] = p
  return m
}

// ── Roster / club-level reads ────────────────────────────────────────────────

export async function getPeople(): Promise<Person[]> {
  if (isSeedMode) return seed.seedPeople
  const { data, error } = await supabase!
    .from('people')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as Person[]
}

export async function getOfficerTeam(): Promise<OfficerTeamRow[]> {
  if (isSeedMode) return seed.seedOfficerTeam
  const { data, error } = await supabase!
    .from('officer_team')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as OfficerTeamRow[]
}

export async function getSocials(): Promise<LinkSocial[]> {
  if (isSeedMode) return seed.seedSocials
  const { data, error } = await supabase!
    .from('links_socials')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as LinkSocial[]
}

export async function getUpcoming(): Promise<UpcomingEvent[]> {
  if (isSeedMode) return seed.seedUpcoming
  const { data, error } = await supabase!
    .from('upcoming_events')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('date', { ascending: true })
  if (error) throw error
  return data as UpcomingEvent[]
}

export async function getTimeControl(): Promise<TimeControlRule[]> {
  if (isSeedMode) return seed.seedTimeControl
  const { data, error } = await supabase!
    .from('time_control_rules')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data as TimeControlRule[]
}

export async function getClubRow(): Promise<Club> {
  if (isSeedMode) return seed.seedClub
  const { data, error } = await supabase!
    .from('clubs')
    .select('*')
    .eq('id', CLUB_ID)
    .single()
  if (error) throw error
  return data as Club
}

// ── Meetings ─────────────────────────────────────────────────────────────────

export async function listMeetings(): Promise<Meeting[]> {
  if (isSeedMode)
    return [...seed.seedMeetings].sort((a, b) => a.date.localeCompare(b.date))
  const { data, error } = await supabase!
    .from('meetings')
    .select('*')
    .eq('club_id', CLUB_ID)
    .order('date', { ascending: true })
  if (error) throw error
  return data as Meeting[]
}

export async function getMeetingBundle(meetingId: string): Promise<MeetingBundle | null> {
  if (isSeedMode) {
    const meeting = seed.seedMeetings.find((m) => m.id === meetingId)
    if (!meeting) return null
    const programRows = seed.seedProgramRows.filter((r) => r.meeting_id === meetingId)
    const rowIds = new Set(programRows.map((r) => r.id))
    return {
      meeting,
      programRows,
      assignments: seed.seedAssignments.filter((a) => a.meeting_id === meetingId),
      speeches: seed.seedSpeeches.filter((s) => rowIds.has(s.program_row_id)),
      featured: seed.seedFeatured.find((f) => f.meeting_id === meetingId) ?? null,
      award: seed.seedAwards.find((a) => a.meeting_id === meetingId) ?? null,
    }
  }

  const [mRes, prRes, raRes, fbRes, awRes] = await Promise.all([
    supabase!.from('meetings').select('*').eq('id', meetingId).single(),
    supabase!.from('program_rows').select('*').eq('meeting_id', meetingId).order('sort_order'),
    supabase!.from('role_assignments').select('*').eq('meeting_id', meetingId),
    supabase!.from('featured_block').select('*').eq('meeting_id', meetingId).maybeSingle(),
    supabase!.from('awards').select('*').eq('meeting_id', meetingId).maybeSingle(),
  ])
  if (mRes.error) throw mRes.error
  if (!mRes.data) return null
  const programRows = (prRes.data ?? []) as ProgramRow[]
  const rowIds = programRows.map((r) => r.id)
  const spRes = rowIds.length
    ? await supabase!.from('speeches').select('*').in('program_row_id', rowIds)
    : { data: [] as Speech[], error: null }
  return {
    meeting: mRes.data as Meeting,
    programRows,
    assignments: (raRes.data ?? []) as RoleAssignment[],
    speeches: (spRes.data ?? []) as Speech[],
    featured: (fbRes.data as FeaturedBlock | null) ?? null,
    award: (awRes.data as Award | null) ?? null,
  }
}

/**
 * Assemble the full agenda for a meeting (defaults to the latest scheduled one),
 * paired with the chronologically next meeting for the side-by-side columns.
 */
export async function getAgenda(
  meetingId: string | undefined,
  locale: Locale,
): Promise<{ data: AgendaData; meeting: Meeting; next: Meeting | null } | null> {
  const meetings = await listMeetings()
  if (meetings.length === 0) return null

  const current =
    (meetingId && meetings.find((m) => m.id === meetingId)) ||
    pickDefaultMeeting(meetings)
  if (!current) return null

  const laterMeetings = meetings.filter((m) => m.date > current.date)
  const nextMeeting = laterMeetings[0] ?? null

  const [people, officerTeam, timeControl, socials, upcoming, currentBundle, nextBundle] =
    await Promise.all([
      getPeople(),
      getOfficerTeam(),
      getTimeControl(),
      getSocials(),
      getUpcoming(),
      getMeetingBundle(current.id),
      nextMeeting ? getMeetingBundle(nextMeeting.id) : Promise.resolve(null),
    ])

  if (!currentBundle) return null

  const data = assembleAgenda({
    locale,
    current: currentBundle,
    next: nextBundle,
    officerTeam,
    timeControl,
    socials,
    upcoming,
    peopleById: peopleMap(people),
  })

  return { data, meeting: current, next: nextMeeting }
}

/** Meeting-scope assignments (program_row_id IS NULL) for the planning grid. */
export async function getMeetingScopeAssignments(
  meetingIds: string[],
): Promise<RoleAssignment[]> {
  if (meetingIds.length === 0) return []
  if (isSeedMode)
    return seed.seedAssignments.filter(
      (a) => a.program_row_id === null && meetingIds.includes(a.meeting_id),
    )
  const { data, error } = await supabase!
    .from('role_assignments')
    .select('*')
    .in('meeting_id', meetingIds)
    .is('program_row_id', null)
  if (error) throw error
  return data as RoleAssignment[]
}

// ── Member view: own assignments + theme responses ──────────────────────────

export interface MyAssignment {
  id: string
  role_key: string
  notes: string | null
  meeting_no: number
  meeting_date: string
  meeting_theme: string | null
  program_label: string | null
  time: string | null
}

/** Role assignments linked to a roster person (their own schedule). */
export async function getMyAssignments(personId: string): Promise<MyAssignment[]> {
  if (isSeedMode || !supabase) return []
  const { data, error } = await supabase
    .from('role_assignments')
    .select(
      'id, role_key, notes, meetings(meeting_no, date, theme), program_rows(program_label, time)',
    )
    .eq('person_id', personId)
  if (error) throw error
  // Supabase returns nested objects for the FK joins.
  return (data ?? []).map((r: any) => ({
    id: r.id,
    role_key: r.role_key,
    notes: r.notes,
    meeting_no: r.meetings?.meeting_no ?? 0,
    meeting_date: r.meetings?.date ?? '',
    meeting_theme: r.meetings?.theme ?? null,
    program_label: r.program_rows?.program_label ?? null,
    time: r.program_rows?.time ?? null,
  }))
}

export async function getThemeResponses(meetingId: string) {
  if (isSeedMode || !supabase) return []
  const { data, error } = await supabase
    .from('theme_responses')
    .select('id, response_text, author_id, person_id, created_at')
    .eq('meeting_id', meetingId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function submitThemeResponse(params: {
  meetingId: string
  authorId: string
  personId: string | null
  text: string
}): Promise<void> {
  if (!supabase) throw new Error('Backend not configured')
  const { error } = await supabase.from('theme_responses').insert({
    club_id: CLUB_ID,
    meeting_id: params.meetingId,
    author_id: params.authorId,
    person_id: params.personId,
    response_text: params.text,
  })
  if (error) throw error
}

/** Default agenda = the next today-or-future meeting, else the latest one. */
function pickDefaultMeeting(meetings: Meeting[]): Meeting | null {
  if (meetings.length === 0) return null
  // In seed-preview mode the sample meetings sit in the past; pin to #1545 so the
  // preview reproduces the reference PDF (current + next side by side).
  if (isSeedMode) {
    return meetings.find((m) => m.id === seed.MEETING_CURRENT) ?? meetings[0]
  }
  const todayIso = new Date().toISOString().slice(0, 10)
  const upcoming = meetings.filter((m) => m.date >= todayIso)
  if (upcoming.length > 0) return upcoming[0]
  return meetings[meetings.length - 1]
}
