/**
 * assembleAgenda — turns RAW domain rows into the render-ready `AgendaData`
 * contract. ALL business logic, locale resolution, and string derivation lives
 * here (NOT in the renderer): joining assignee names, applying the open-role
 * marker, aligning the current/next meeting columns, formatting labels.
 *
 * This is a pure function: same inputs → same `AgendaData`. No fetching.
 */
import { club, pickLocale, type Locale } from '@/lib/config'
import type {
  Award,
  FeaturedBlock,
  LinkSocial,
  MeetingBundle,
  OfficerTeamRow,
  Person,
  TimeControlRule,
  UpcomingEvent,
} from '@/lib/types'
import type {
  AgendaData,
  AgendaProgramRow,
  AgendaSocial,
} from './agendaData'

export interface AssembleInput {
  locale: Locale
  current: MeetingBundle
  next: MeetingBundle | null
  officerTeam: OfficerTeamRow[]
  timeControl: TimeControlRule[]
  socials: LinkSocial[]
  upcoming: UpcomingEvent[]
  peopleById: Record<string, Person>
}

function personDisplay(
  loc: Locale,
  peopleById: Record<string, Person>,
  personId: string | null,
  fallbackName: string | null,
): string {
  if (personId && peopleById[personId]) {
    const p = peopleById[personId]
    return pickLocale(loc, p.display_name_en, p.display_name_zh ?? undefined)
  }
  return fallbackName ?? ''
}

/** Join the assignee display strings for one program row. */
function assigneesForRow(
  loc: Locale,
  bundle: MeetingBundle | null,
  rowId: string | null,
  peopleById: Record<string, Person>,
): string {
  if (!bundle || !rowId) return ''
  return bundle.assignments
    .filter((a) => a.program_row_id === rowId)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((a) => personDisplay(loc, peopleById, a.person_id, a.person_name))
    .filter(Boolean)
    .join(', ')
}

export function assembleAgenda(input: AssembleInput): AgendaData {
  const { locale: loc, current, next, peopleById } = input
  const m = current.meeting

  // Align next meeting's rows to current rows by sort_order (the side-by-side
  // columns track position, matching the source spreadsheet).
  const nextRowsByOrder = new Map(
    (next?.programRows ?? []).map((r) => [r.sort_order, r]),
  )

  const rows: AgendaProgramRow[] = [...current.programRows]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((row) => {
      const nextRow = nextRowsByOrder.get(row.sort_order) ?? null
      return {
        time: row.time ?? '',
        minutes: row.minutes ?? '',
        programLabel: row.program_label,
        highlight: row.highlight,
        currentAssignees: assigneesForRow(loc, current, row.id, peopleById),
        nextAssignees: assigneesForRow(loc, next, nextRow?.id ?? null, peopleById),
      }
    })

  const award: Award | null = current.award
  const featured: FeaturedBlock | null = current.featured

  // Featured title encodes "eyebrow|personLine".
  let featuredEyebrow = ''
  let featuredPersonLine = ''
  if (featured) {
    const [eyebrow, personLine] = featured.title.split('|')
    featuredEyebrow = eyebrow ?? ''
    featuredPersonLine = personLine ?? ''
  }

  const openMarker = club.openRoleMarker

  const socialsToAgenda = (s: LinkSocial): AgendaSocial => ({
    kind: s.kind,
    label: s.label ?? '',
    url: s.url,
    qrImageUrl: s.qr_image_url,
  })

  const page1Kinds = new Set(['evoting', 'membership'])
  const page2Kinds = new Set(['fb', 'line', 'ig'])

  const clubNo = club.identity.clubNo
  const nameZh = pickLocale(loc, club.identity.nameZh, club.identity.nameZh)
  // The big two-tone title is a club campaign wordmark (same on both pages),
  // distinct from the per-meeting Theme shown in the info bar. Falls back to the
  // meeting theme if a club doesn't set a campaign wordmark.
  const wordmark = club.identity.campaignWordmark || (m.theme ?? '')

  return {
    header: {
      themeTitle: wordmark,
      clubNameEn: club.identity.nameEn,
      clubNameZh: nameZh,
      logoPath: club.identity.logoPath,
      logoTagline: club.identity.logoTagline,
      clubNoLabel: `Club No. ${clubNo}`,
      sinceLabel: club.identity.sinceLabel,
    },
    infoBar: {
      meetingPatternLabel: `Meeting Time : ${pickLocale(loc, club.meeting.patternEn, club.meeting.patternZh)}`,
      venueLabel: `Venue: ${pickLocale(loc, club.meeting.venueEn, club.meeting.venueZh)}`,
      admissionLabel: `Admission Fee : ${pickLocale(loc, club.meeting.admissionEn, club.meeting.admissionZh)}`,
      meetingNoLabel: `Meeting No. ${m.meeting_no}`,
      dateLabel: m.date,
      theme: m.theme ?? '',
      question: m.question ?? '',
    },
    program: {
      currentColumnLabel: m.date,
      nextColumnLabel: next?.meeting.date ?? '',
      rows,
    },
    footer: {
      joinCta: pickLocale(loc, club.ui.joinCtaEn, club.ui.joinCtaZh),
      joinBlurb: pickLocale(loc, club.ui.joinBlurbEn, club.ui.joinBlurbZh),
      page1Qrs: input.socials
        .filter((s) => page1Kinds.has(s.kind))
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(socialsToAgenda),
    },

    recap: award
      ? {
          headingLabel: award.recap_heading ?? '',
          bestSpeaker: award.best_speaker ?? '',
          bestEvaluator: award.best_evaluator ?? '',
          bestTopicsSpeaker: award.best_topics_speaker ?? '',
          bestSessionMaster: award.best_session_master ?? '',
          attendMembersLabel: `Attend Members: ${m.attend_members ?? ''}`,
          attendGuestsLabel: `Attend Guests: ${m.attend_guests ?? ''}`,
        }
      : null,

    engagingPresent: (() => {
      const speeches = [...(current.speeches ?? [])].sort((a, b) => a.slot - b.slot)
      if (speeches.length === 0) return null
      return {
        title: 'The ENGAGING Present',
        speeches: speeches.map((s) => ({
          slotLabel: `Speaker ${s.slot}`,
          speaker: s.is_open
            ? openMarker
            : personDisplay(loc, peopleById, s.person_id, s.speaker_name),
          isOpen: s.is_open,
          project: [s.pathway_text, s.title].filter(Boolean).join(': '),
          speechPurpose: s.speech_purpose ?? '',
          evaluator: personDisplay(loc, peopleById, s.evaluator_person_id, s.evaluator_name),
          evaluatorPurpose: s.evaluator_purpose ?? '',
        })),
      }
    })(),

    featured: featured
      ? {
          eyebrow: featuredEyebrow,
          personLine: featuredPersonLine,
          credentials: featured.credentials ?? [],
          description: featured.description ?? '',
        }
      : null,

    preparedTitle: 'The PROMISING Future',
    preparedSpeeches: [...(next?.speeches ?? [])]
      .sort((a, b) => a.slot - b.slot)
      .map((s) => ({
        slotLabel: `Speaker${s.slot}`,
        speakerText: s.is_open
          ? openMarker
          : personDisplay(loc, peopleById, s.person_id, s.speaker_name),
        isOpen: s.is_open,
      })),

    timeControlTitle: 'What you need to know – Time Control',
    timeControl: input.timeControl
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((t) => {
        const thresholds = `${t.green}=Green, ${t.yellow}=Yellow, ${t.red}=Red, ${t.bell} Bell`
        const note = t.note ? ` (${t.note})` : ''
        return {
          category: t.category,
          detail: `${t.max_minutes}, ${thresholds}${note}`,
        }
      }),

    officerTeamTitle: 'Officer Team 2026 - 2027',
    officerTeam: input.officerTeam
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((o) => ({
        roleLabel: o.role_label,
        lead: personDisplay(loc, peopleById, o.lead_person_id, o.lead_name),
        deputy: personDisplay(loc, peopleById, o.deputy_person_id, o.deputy_name),
      })),

    themeWordmark: wordmark,

    socialsTitle: 'Connect with us online!',
    emailLabel: `Email: ${club.meeting.email}`,
    socials: input.socials
      .filter((s) => page2Kinds.has(s.kind))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(socialsToAgenda),

    upcomingTitle: 'Upcoming Events',
    upcomingEvents: input.upcoming.map((u) => ({
      dateLabel: u.date,
      label: u.label,
    })),
  }
}
