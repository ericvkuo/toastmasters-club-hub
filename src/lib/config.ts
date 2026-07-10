/**
 * Typed accessor for config/club.config.json.
 *
 * Every club-specific string the UI shows comes from here. Import `club` and
 * read fields; never inline a club name, venue, role label, etc. in a component.
 */
import raw from '@config/club.config.json'

export type Locale = string

export interface RoleDef {
  key: string
  labelEn: string
  labelZh: string
  scope: 'meeting' | 'row'
  multiple?: boolean
}

export interface RowTypeDef {
  key: string
  labelEn: string
  labelZh: string
}

export interface ProgramRowTemplate {
  time: string
  minutes: string
  rowType: string
  programLabel: string
  highlight: boolean
}

export interface OfficerRoleDef {
  key: string
  labelEn: string
  labelZh: string
  hasDeputy: boolean
}

export interface TimeControlDefault {
  category: string
  categoryZh: string
  maxLabel: string
  green: string
  yellow: string
  red: string
  bell: string
  note?: string
}

export interface SocialKindDef {
  kind: string
  labelEn: string
  labelZh: string
}

export interface ClubConfig {
  configVersion: number
  clubId: string
  identity: {
    nameEn: string
    nameZh: string
    shortNameEn: string
    shortNameZh: string
    clubNo: string
    district: string
    foundedYear: number
    sinceLabel: string
    campaignWordmark: string
    logoPath: string
    logoTagline: string
  }
  meeting: {
    patternEn: string
    patternZh: string
    timeRange: string
    venueZh: string
    venueEn: string
    admissionEn: string
    admissionZh: string
    email: string
  }
  i18n: {
    defaultLocale: Locale
    locales: Locale[]
    localeLabels: Record<string, string>
  }
  ui: {
    joinCtaEn: string
    joinCtaZh: string
    joinBlurbEn: string
    joinBlurbZh: string
  }
  auth: {
    emailMagicLink: boolean
    googleSignIn: boolean
  }
  openRoleMarker: string
  roles: RoleDef[]
  programRowTypes: RowTypeDef[]
  programRowTemplate: ProgramRowTemplate[]
  officerRoles: OfficerRoleDef[]
  timeControlDefaults: TimeControlDefault[]
  socialKinds: SocialKindDef[]
}

// Cast through unknown because the JSON carries a "$schema" hint field.
export const club = raw as unknown as ClubConfig

/** Look up a role definition by key. */
export function roleByKey(key: string): RoleDef | undefined {
  return club.roles.find((r) => r.key === key)
}

/** Look up an officer-role definition by key. */
export function officerRoleByKey(key: string): OfficerRoleDef | undefined {
  return club.officerRoles.find((r) => r.key === key)
}

/** Pick the EN or ZH variant of a label-pair, falling back to EN. */
export function pickLocale(
  locale: Locale,
  en: string,
  zh: string | undefined,
): string {
  if (locale === 'zh' && zh) return zh
  return en
}
