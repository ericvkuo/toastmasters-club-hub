import { useMemo } from 'react'
import { listMeetings, getPeople, getMeetingScopeAssignments } from '@/data/api'
import { setMeetingRole } from '@/data/admin'
import { useAsync } from '@/lib/useAsync'
import { club } from '@/lib/config'
import PersonPicker from '@/components/PersonPicker'
import type { RoleAssignment } from '@/lib/types'

export default function PlanningGrid() {
  const meetingsState = useAsync(() => listMeetings(), [])
  const peopleState = useAsync(() => getPeople(), [])

  // Only meeting-scope roles appear as grid rows (per-row roles like speakers
  // are managed in the per-meeting builder).
  const roles = club.roles.filter((r) => r.scope === 'meeting')

  const todayIso = new Date().toISOString().slice(0, 10)
  const meetings = useMemo(
    () => (meetingsState.data ?? []).filter((m) => m.date >= todayIso).slice(0, 8),
    [meetingsState.data, todayIso],
  )
  const meetingIds = meetings.map((m) => m.id)

  const assignmentsState = useAsync(
    () => getMeetingScopeAssignments(meetingIds),
    [meetingIds.join(',')],
  )

  // Index assignments by `${meetingId}:${roleKey}`.
  const byKey = useMemo(() => {
    const m = new Map<string, RoleAssignment>()
    for (const a of assignmentsState.data ?? []) m.set(`${a.meeting_id}:${a.role_key}`, a)
    return m
  }, [assignmentsState.data])

  if (meetingsState.loading)
    return <p className="py-12 text-center text-sm text-brand-muted">Loading…</p>
  if (meetings.length === 0)
    return (
      <p className="py-12 text-center text-sm text-brand-muted">
        No upcoming meetings. Create one in the Meetings tab.
      </p>
    )

  return (
    <div>
      <p className="text-sm text-brand-muted mb-4">
        Fill role-takers across upcoming meetings. Changes save automatically.
        Per-row roles (prepared speakers, individual evaluators) are managed in
        each meeting's agenda builder.
      </p>
      <div className="overflow-x-auto rounded-xl border border-brand-ink/10 bg-brand-surface shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-brand text-white text-xs font-semibold uppercase tracking-wide">
              <th className="sticky left-0 z-10 bg-brand px-3.5 py-3 text-left">Role</th>
              {meetings.map((m) => (
                <th key={m.id} className="px-3.5 py-3 text-left whitespace-nowrap min-w-[180px]">
                  #{m.meeting_no}
                  <div className="mt-0.5 font-normal normal-case tracking-normal text-white/80">
                    {m.date}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.key} className="group border-t border-brand-ink/5 transition-colors hover:bg-brand/[0.03]">
                <th className="sticky left-0 z-10 whitespace-nowrap border-r border-brand-ink/10 bg-brand-surface px-3.5 py-3 text-left text-sm font-medium text-brand-ink transition-colors group-hover:bg-brand/[0.03]">
                  {role.labelEn}
                </th>
                {meetings.map((m) => {
                  const a = byKey.get(`${m.id}:${role.key}`)
                  return (
                    <td key={m.id} className="px-2.5 py-2.5 align-top">
                      <PersonPicker
                        people={peopleState.data ?? []}
                        personId={a?.person_id ?? null}
                        personName={a?.person_name ?? null}
                        onChange={async (v) => {
                          await setMeetingRole(m.id, role.key, v)
                          assignmentsState.reload()
                        }}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
