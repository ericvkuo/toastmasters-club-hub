/**
 * Officer mutation layer. Every function here requires a configured Supabase
 * backend AND an officer session (enforced by RLS). The officer UI calls these.
 * Pages never touch the Supabase client directly.
 */
import { supabase } from '@/lib/supabase'
import { club } from '@/lib/config'
import type {
  Award,
  FeaturedBlock,
  LinkSocial,
  Meeting,
  OfficerTeamRow,
  Person,
  ProgramRow,
  RoleAssignment,
  Speech,
  TimeControlRule,
  UpcomingEvent,
} from '@/lib/types'

const CLUB_ID = club.clubId

function db() {
  if (!supabase) throw new Error('Backend not configured — editing is disabled in preview mode.')
  return supabase
}

// ── Generic helpers ──────────────────────────────────────────────────────────
async function insertReturning<T>(table: string, row: Record<string, unknown>): Promise<T> {
  const { data, error } = await db().from(table).insert(row).select().single()
  if (error) throw error
  return data as T
}

async function updateRow<T>(table: string, id: string, patch: Record<string, unknown>): Promise<T> {
  const { data, error } = await db().from(table).update(patch).eq('id', id).select().single()
  if (error) throw error
  return data as T
}

export async function deleteById(table: string, id: string): Promise<void> {
  const { error } = await db().from(table).delete().eq('id', id)
  if (error) throw error
}

// ── People / roster ──────────────────────────────────────────────────────────
export function createPerson(p: Partial<Person>): Promise<Person> {
  return insertReturning<Person>('people', {
    club_id: CLUB_ID,
    display_name_en: p.display_name_en ?? 'New member',
    display_name_zh: p.display_name_zh ?? null,
    headshot_url: p.headshot_url ?? null,
    bio: p.bio ?? null,
    joined_date: p.joined_date ?? null,
    is_active: p.is_active ?? true,
    sort_order: p.sort_order ?? 0,
    email: p.email ?? null,
  })
}
export const updatePerson = (id: string, patch: Partial<Person>) => updateRow<Person>('people', id, patch)

// ── Meetings ─────────────────────────────────────────────────────────────────
/** Create a meeting and pre-fill its program rows from config.programRowTemplate. */
export async function createMeeting(m: Partial<Meeting>): Promise<Meeting> {
  const meeting = await insertReturning<Meeting>('meetings', {
    club_id: CLUB_ID,
    meeting_no: m.meeting_no ?? 0,
    date: m.date ?? new Date().toISOString().slice(0, 10),
    theme: m.theme ?? null,
    question: m.question ?? null,
    notes: m.notes ?? null,
    status: m.status ?? 'scheduled',
  })
  const template = club.programRowTemplate.map((t, i) => ({
    meeting_id: meeting.id,
    sort_order: i,
    time: t.time,
    minutes: t.minutes,
    row_type: t.rowType,
    program_label: t.programLabel,
    highlight: t.highlight,
  }))
  if (template.length > 0) {
    const { error } = await db().from('program_rows').insert(template)
    if (error) throw error
  }
  return meeting
}
export const updateMeeting = (id: string, patch: Partial<Meeting>) => updateRow<Meeting>('meetings', id, patch)

// ── Program rows ─────────────────────────────────────────────────────────────
export function createProgramRow(meetingId: string, sortOrder: number): Promise<ProgramRow> {
  return insertReturning<ProgramRow>('program_rows', {
    meeting_id: meetingId,
    sort_order: sortOrder,
    time: '',
    minutes: '',
    row_type: 'custom',
    program_label: 'New item',
    highlight: false,
  })
}
export const updateProgramRow = (id: string, patch: Partial<ProgramRow>) =>
  updateRow<ProgramRow>('program_rows', id, patch)

/** Persist a new ordering: writes sort_order for each row id in array order. */
export async function reorderProgramRows(orderedIds: string[]): Promise<void> {
  await Promise.all(
    orderedIds.map((id, i) => db().from('program_rows').update({ sort_order: i }).eq('id', id)),
  )
}

// ── Role assignments ─────────────────────────────────────────────────────────
export function createAssignment(a: Partial<RoleAssignment>): Promise<RoleAssignment> {
  return insertReturning<RoleAssignment>('role_assignments', {
    club_id: CLUB_ID,
    meeting_id: a.meeting_id,
    program_row_id: a.program_row_id ?? null,
    role_key: a.role_key ?? 'rowAssignee',
    person_id: a.person_id ?? null,
    person_name: a.person_name ?? null,
    notes: a.notes ?? null,
    sort_order: a.sort_order ?? 0,
  })
}
export const updateAssignment = (id: string, patch: Partial<RoleAssignment>) =>
  updateRow<RoleAssignment>('role_assignments', id, patch)

/**
 * Set the single meeting-scope assignment for (meeting, role): upsert one row
 * with program_row_id NULL. Empty value clears it. Used by the planning grid.
 */
export async function setMeetingRole(
  meetingId: string,
  roleKey: string,
  value: { personId: string | null; personName: string | null },
): Promise<void> {
  const { data, error } = await db()
    .from('role_assignments')
    .select('id')
    .eq('meeting_id', meetingId)
    .eq('role_key', roleKey)
    .is('program_row_id', null)
    .maybeSingle()
  if (error) throw error

  const empty = !value.personId && !value.personName
  if (data) {
    if (empty) {
      await deleteById('role_assignments', (data as { id: string }).id)
    } else {
      await updateAssignment((data as { id: string }).id, {
        person_id: value.personId,
        person_name: value.personName,
      })
    }
  } else if (!empty) {
    await createAssignment({
      meeting_id: meetingId,
      role_key: roleKey,
      person_id: value.personId,
      person_name: value.personName,
    })
  }
}

/**
 * Set the single row-scope assignee (the agenda's current/next column cell):
 * upsert one role_assignments row for (meetingId, programRowId, 'rowAssignee').
 */
export async function setRowAssignee(
  meetingId: string,
  programRowId: string,
  value: { personId: string | null; personName: string | null },
): Promise<void> {
  const { data, error } = await db()
    .from('role_assignments')
    .select('id')
    .eq('program_row_id', programRowId)
    .eq('role_key', 'rowAssignee')
    .maybeSingle()
  if (error) throw error

  const empty = !value.personId && !value.personName
  if (data) {
    if (empty) await deleteById('role_assignments', (data as { id: string }).id)
    else
      await updateAssignment((data as { id: string }).id, {
        person_id: value.personId,
        person_name: value.personName,
      })
  } else if (!empty) {
    await createAssignment({
      meeting_id: meetingId,
      program_row_id: programRowId,
      role_key: 'rowAssignee',
      person_id: value.personId,
      person_name: value.personName,
    })
  }
}

// ── Speeches ─────────────────────────────────────────────────────────────────
export function createSpeech(rowId: string, slot: number): Promise<Speech> {
  return insertReturning<Speech>('speeches', {
    program_row_id: rowId,
    slot,
    speaker_name: null,
    title: null,
    pathway_text: null,
    time_range: null,
    is_open: true,
  })
}
export const updateSpeech = (id: string, patch: Partial<Speech>) => updateRow<Speech>('speeches', id, patch)

// ── Awards / featured ────────────────────────────────────────────────────────
export async function upsertAward(meetingId: string, a: Partial<Award>): Promise<Award> {
  const { data: existing } = await db().from('awards').select('id').eq('meeting_id', meetingId).maybeSingle()
  if (existing) return updateRow<Award>('awards', (existing as { id: string }).id, a)
  return insertReturning<Award>('awards', { meeting_id: meetingId, ...a })
}

export async function upsertFeatured(meetingId: string, f: Partial<FeaturedBlock>): Promise<FeaturedBlock> {
  const { data: existing } = await db().from('featured_block').select('id').eq('meeting_id', meetingId).maybeSingle()
  if (existing) return updateRow<FeaturedBlock>('featured_block', (existing as { id: string }).id, f)
  return insertReturning<FeaturedBlock>('featured_block', {
    meeting_id: meetingId,
    title: f.title ?? 'Featured',
    ...f,
  })
}

// ── Officer team ─────────────────────────────────────────────────────────────
export function createOfficer(o: Partial<OfficerTeamRow>): Promise<OfficerTeamRow> {
  return insertReturning<OfficerTeamRow>('officer_team', {
    club_id: CLUB_ID,
    role_label: o.role_label ?? 'New role',
    role_key: o.role_key ?? null,
    lead_person_id: o.lead_person_id ?? null,
    lead_name: o.lead_name ?? '',
    deputy_person_id: o.deputy_person_id ?? null,
    deputy_name: o.deputy_name ?? '',
    sort_order: o.sort_order ?? 0,
  })
}
export const updateOfficer = (id: string, patch: Partial<OfficerTeamRow>) =>
  updateRow<OfficerTeamRow>('officer_team', id, patch)

// ── Time control ─────────────────────────────────────────────────────────────
export const updateTimeControl = (id: string, patch: Partial<TimeControlRule>) =>
  updateRow<TimeControlRule>('time_control_rules', id, patch)

// ── Socials / upcoming ───────────────────────────────────────────────────────
export const updateSocial = (id: string, patch: Partial<LinkSocial>) =>
  updateRow<LinkSocial>('links_socials', id, patch)

export function createUpcoming(e: Partial<UpcomingEvent>): Promise<UpcomingEvent> {
  return insertReturning<UpcomingEvent>('upcoming_events', {
    club_id: CLUB_ID,
    date: e.date ?? new Date().toISOString().slice(0, 10),
    label: e.label ?? '',
  })
}
export const updateUpcoming = (id: string, patch: Partial<UpcomingEvent>) =>
  updateRow<UpcomingEvent>('upcoming_events', id, patch)

// ── Profiles (promote/demote) ────────────────────────────────────────────────
export async function setProfileRole(profileId: string, role: 'guest' | 'member' | 'officer') {
  const { error } = await db().from('profiles').update({ role }).eq('id', profileId)
  if (error) throw error
}

// ── Storage uploads ──────────────────────────────────────────────────────────
/** Upload a file to a bucket and return its public URL. */
export async function uploadFile(
  bucket: 'assets' | 'headshots',
  file: File,
  pathPrefix = '',
): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'bin'
  // Avoid Date.now collisions without relying on it: include size + name slug.
  const slug = file.name.replace(/[^a-zA-Z0-9]+/g, '-').slice(0, 24)
  const path = `${pathPrefix}${CLUB_ID}/${slug}-${file.size}.${ext}`
  const { error } = await db().storage.from(bucket).upload(path, file, { upsert: true })
  if (error) throw error
  const { data } = db().storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}
