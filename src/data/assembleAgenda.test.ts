import { describe, it, expect } from 'vitest'
import { assembleAgenda, type AssembleInput } from './assembleAgenda'
import { club } from '@/lib/config'
import type {
  Award,
  Meeting,
  MeetingBundle,
  Person,
  ProgramRow,
  RoleAssignment,
  Speech,
} from '@/lib/types'

// ── Minimal fixtures (hand-built so the test is robust to seed changes) ──────
const emma: Person = {
  id: 'p_emma', club_id: 'c', display_name_en: 'Emma Liu', display_name_zh: null,
  headshot_url: null, bio: null, joined_date: null, is_active: true, sort_order: 1, email: null,
}
const peopleById = { p_emma: emma }

function meeting(id: string, no: number, over: Partial<Meeting> = {}): Meeting {
  return {
    id, club_id: 'c', meeting_no: no, date: '2026-07-09', theme: 'Fresh Start',
    question: 'Q?', notes: null, status: 'scheduled', attend_members: 12, attend_guests: 5, ...over,
  }
}
function row(id: string, meetingId: string, sort: number, label: string, over: Partial<ProgramRow> = {}): ProgramRow {
  return { id, meeting_id: meetingId, sort_order: sort, time: '7:00', minutes: '5', row_type: 'opening', program_label: label, highlight: false, ...over }
}
function assignment(id: string, meetingId: string, rowId: string | null, over: Partial<RoleAssignment> = {}): RoleAssignment {
  return { id, club_id: 'c', meeting_id: meetingId, program_row_id: rowId, role_key: 'rowAssignee', person_id: null, person_name: null, notes: null, sort_order: 0, ...over }
}
function speech(id: string, rowId: string, slot: number, over: Partial<Speech> = {}): Speech {
  return {
    id, program_row_id: rowId, slot, person_id: null, speaker_name: null, title: null,
    pathway_project_id: null, pathway_text: null, time_range: null, is_open: false,
    speech_purpose: null, evaluator_person_id: null, evaluator_name: null, evaluator_purpose: null, ...over,
  }
}

function baseInput(): AssembleInput {
  const cur = meeting('m1', 1552)
  const nxt = meeting('m2', 1553, { theme: null, question: null })
  const curRows: ProgramRow[] = [
    row('r0', 'm1', 0, 'Registration'),
    row('r1', 'm1', 1, 'Manual Speech', { row_type: 'prepared_speech', highlight: true }),
  ]
  const nxtRows: ProgramRow[] = [row('nr0', 'm2', 0, 'Registration'), row('nr1', 'm2', 1, 'Manual Speech')]
  const current: MeetingBundle = {
    meeting: cur,
    programRows: curRows,
    assignments: [
      assignment('a0', 'm1', 'r0', { person_name: 'Alice Chin', sort_order: 0 }),
      assignment('a1', 'm1', 'r0', { person_id: 'p_emma', sort_order: 1 }),
    ],
    speeches: [
      speech('cs1', 'r1', 1, {
        person_id: 'p_emma', speaker_name: 'Emma Liu', pathway_text: 'PM L1P2', title: 'The Advanced Pathway',
        speech_purpose: 'Practice a well-organized speech.', evaluator_name: 'Mike Yang',
        evaluator_purpose: 'Assess structure and clarity.',
      }),
    ],
    featured: null,
    award: { id: 'aw', meeting_id: 'm1', best_speaker: 'All', best_evaluator: 'All', best_topics_speaker: 'Emma Liu', best_session_master: 'X', recap_heading: 'Recap' } as Award,
  }
  const next: MeetingBundle = {
    meeting: nxt,
    programRows: nxtRows,
    assignments: [assignment('na0', 'm2', 'nr0', { person_name: 'Cindy Tsai' })],
    speeches: [speech('ns1', 'nr1', 1, { is_open: true })],
    featured: null,
    award: null,
  }
  return { locale: 'en', current, next, officerTeam: [], timeControl: [], socials: [], upcoming: [], peopleById }
}

describe('assembleAgenda', () => {
  it('uses the campaign wordmark for the header title, not the meeting theme', () => {
    const d = assembleAgenda(baseInput())
    expect(d.header.themeTitle).toBe(club.identity.campaignWordmark)
    expect(d.infoBar.theme).toBe('Fresh Start') // per-meeting theme stays in the info bar
    expect(d.infoBar.meetingNoLabel).toBe('Meeting No. 1552')
  })

  it('joins row assignees (free text + resolved roster person) and aligns the next column by sort_order', () => {
    const d = assembleAgenda(baseInput())
    const reg = d.program.rows[0]
    expect(reg.currentAssignees).toBe('Alice Chin, Emma Liu')
    expect(reg.nextAssignees).toBe('Cindy Tsai')
    expect(d.program.rows[1].highlight).toBe(true)
  })

  it('builds "The ENGAGING Present" from the current meeting speeches with purposes + evaluator', () => {
    const d = assembleAgenda(baseInput())
    expect(d.engagingPresent).not.toBeNull()
    const s = d.engagingPresent!.speeches[0]
    expect(s.speaker).toBe('Emma Liu')
    expect(s.project).toBe('PM L1P2: The Advanced Pathway')
    expect(s.speechPurpose).toContain('well-organized')
    expect(s.evaluator).toBe('Mike Yang')
    expect(s.evaluatorPurpose).toContain('structure')
  })

  it('applies the open-role marker to open next-meeting speeches ("PROMISING Future")', () => {
    const d = assembleAgenda(baseInput())
    expect(d.preparedSpeeches[0].isOpen).toBe(true)
    expect(d.preparedSpeeches[0].speakerText).toBe(club.openRoleMarker)
  })

  it('maps awards into the recap block', () => {
    const d = assembleAgenda(baseInput())
    expect(d.recap?.bestTopicsSpeaker).toBe('Emma Liu')
    expect(d.recap?.attendMembersLabel).toBe('Attend Members: 12')
  })

  it('returns no engagingPresent when the meeting has no speeches', () => {
    const input = baseInput()
    input.current.speeches = []
    expect(assembleAgenda(input).engagingPresent).toBeNull()
  })
})
