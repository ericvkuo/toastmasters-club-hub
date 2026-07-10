import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMeetingBundle, getPeople } from '@/data/api'
import {
  updateMeeting,
  createProgramRow,
  updateProgramRow,
  deleteById,
  reorderProgramRows,
  setRowAssignee,
  createSpeech,
  updateSpeech,
  upsertAward,
  upsertFeatured,
} from '@/data/admin'
import { useAsync } from '@/lib/useAsync'
import { club } from '@/lib/config'
import type { ProgramRow, Speech, Person } from '@/lib/types'
import PersonPicker from '@/components/PersonPicker'

const inputClass =
  'w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none'
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-brand-muted'
const secondaryBtnClass =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand/5 disabled:opacity-40'
const destructiveBtnClass =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50'
const checkboxClass = 'h-4 w-4 rounded border-brand-ink/25 text-brand focus:ring-2 focus:ring-brand/25'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-brand-ink/10 bg-brand-surface p-5 shadow-sm sm:p-6">
      <h2 className="font-heading text-xl font-bold tracking-tight text-brand-ink mb-4">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  )
}

function SpeechEditor({ rowId, speeches, onChanged }: { rowId: string; speeches: Speech[]; onChanged: () => void }) {
  const rowSpeeches = speeches.filter((s) => s.program_row_id === rowId).sort((a, b) => a.slot - b.slot)
  return (
    <div className="mt-3 space-y-4 border-l-2 border-brand/15 pl-4">
      {rowSpeeches.map((s) => (
        <div key={s.id} className="rounded-lg border border-brand-ink/10 p-3">
          <div className="grid gap-3 sm:grid-cols-4 sm:items-end">
            <Field label={`Speaker ${s.slot}`}>
              <input
                className={inputClass}
                defaultValue={s.speaker_name ?? ''}
                placeholder="Name (member or guest)"
                onBlur={(e) => updateSpeech(s.id, { speaker_name: e.target.value, is_open: !e.target.value }).then(onChanged)}
              />
            </Field>
            <Field label="Pathway / project">
              <input
                className={inputClass}
                defaultValue={s.pathway_text ?? ''}
                placeholder="e.g. EH L3P2"
                onBlur={(e) => updateSpeech(s.id, { pathway_text: e.target.value })}
              />
            </Field>
            <Field label="Speech title">
              <input
                className={inputClass}
                defaultValue={s.title ?? ''}
                placeholder="Title"
                onBlur={(e) => updateSpeech(s.id, { title: e.target.value })}
              />
            </Field>
            <Field label="Time range">
              <input
                className={inputClass}
                defaultValue={s.time_range ?? ''}
                placeholder="e.g. 5-7"
                onBlur={(e) => updateSpeech(s.id, { time_range: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Speech purpose" className="mt-3">
            <textarea
              className={inputClass}
              rows={2}
              defaultValue={s.speech_purpose ?? ''}
              placeholder="The purpose of this project is…"
              onBlur={(e) => updateSpeech(s.id, { speech_purpose: e.target.value })}
            />
          </Field>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Evaluator">
              <input
                className={inputClass}
                defaultValue={s.evaluator_name ?? ''}
                placeholder="Evaluator name"
                onBlur={(e) => updateSpeech(s.id, { evaluator_name: e.target.value })}
              />
            </Field>
            <Field label="Evaluator purpose">
              <input
                className={inputClass}
                defaultValue={s.evaluator_purpose ?? ''}
                placeholder="What the evaluation focuses on"
                onBlur={(e) => updateSpeech(s.id, { evaluator_purpose: e.target.value })}
              />
            </Field>
          </div>
          <label className="mt-3 flex items-center gap-2 text-xs font-medium text-brand-ink">
            <input
              type="checkbox"
              className={checkboxClass}
              defaultChecked={s.is_open}
              onChange={(e) => updateSpeech(s.id, { is_open: e.target.checked }).then(onChanged)}
            />
            Open slot ("Still available!")
          </label>
        </div>
      ))}
      <button
        className={secondaryBtnClass}
        onClick={() => createSpeech(rowId, rowSpeeches.length + 1).then(onChanged)}
      >
        + Add speaker slot
      </button>
    </div>
  )
}

function RowEditor({
  row,
  people,
  meetingId,
  speeches,
  assigneeValue,
  onChanged,
}: {
  row: ProgramRow
  people: Person[]
  meetingId: string
  speeches: Speech[]
  assigneeValue: { personId: string | null; personName: string | null }
  onChanged: () => void
}) {
  return (
    <div className={`rounded-lg border border-brand-ink/10 p-4 ${row.highlight ? 'bg-brand-highlight/30' : 'bg-brand-surface'}`}>
      <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
        <input
          className={`${inputClass} sm:col-span-1`}
          defaultValue={row.time ?? ''}
          placeholder="Time"
          onBlur={(e) => updateProgramRow(row.id, { time: e.target.value })}
        />
        <input
          className={`${inputClass} sm:col-span-1`}
          defaultValue={row.minutes ?? ''}
          placeholder="min"
          onBlur={(e) => updateProgramRow(row.id, { minutes: e.target.value })}
        />
        <input
          className={`${inputClass} sm:col-span-4`}
          defaultValue={row.program_label}
          placeholder="Program item"
          onBlur={(e) => updateProgramRow(row.id, { program_label: e.target.value })}
        />
        <select
          className={`${inputClass} sm:col-span-2`}
          defaultValue={row.row_type}
          onChange={(e) => updateProgramRow(row.id, { row_type: e.target.value }).then(onChanged)}
        >
          {club.programRowTypes.map((t) => (
            <option key={t.key} value={t.key}>
              {t.labelEn}
            </option>
          ))}
        </select>
        <div className="sm:col-span-3">
          <PersonPicker
            people={people}
            personId={assigneeValue.personId}
            personName={assigneeValue.personName}
            onChange={async (v) => {
              await setRowAssignee(meetingId, row.id, v)
              onChanged()
            }}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-xs font-medium text-brand-ink">
          <input
            type="checkbox"
            className={checkboxClass}
            defaultChecked={row.highlight}
            onChange={(e) => updateProgramRow(row.id, { highlight: e.target.checked }).then(onChanged)}
          />
          Highlight
        </label>
        <button
          className={`${destructiveBtnClass} ml-auto`}
          onClick={() => deleteById('program_rows', row.id).then(onChanged)}
        >
          Delete row
        </button>
      </div>
      {row.row_type === 'prepared_speech' && (
        <SpeechEditor rowId={row.id} speeches={speeches} onChanged={onChanged} />
      )}
    </div>
  )
}

export default function MeetingBuilder() {
  const { id } = useParams<{ id: string }>()
  const bundle = useAsync(() => (id ? getMeetingBundle(id) : Promise.resolve(null)), [id])
  const people = useAsync(() => getPeople(), [])
  const [saving, setSaving] = useState(false)

  if (bundle.loading) return <p className="py-12 text-center text-sm text-brand-muted">Loading…</p>
  if (!bundle.data || !id)
    return <p className="py-12 text-center text-sm text-brand-muted">Meeting not found.</p>

  const { meeting, programRows, assignments, speeches, award, featured } = bundle.data
  const rows = [...programRows].sort((a, b) => a.sort_order - b.sort_order)

  const assigneeFor = (rowId: string) => {
    const a = assignments.find((x) => x.program_row_id === rowId && x.role_key === 'rowAssignee')
    return { personId: a?.person_id ?? null, personName: a?.person_name ?? null }
  }

  async function move(dir: 'up' | 'down', index: number) {
    const ids = rows.map((r) => r.id)
    const swap = dir === 'up' ? index - 1 : index + 1
    if (swap < 0 || swap >= ids.length) return
    ;[ids[index], ids[swap]] = [ids[swap], ids[index]]
    await reorderProgramRows(ids)
    bundle.reload()
  }

  async function addRow() {
    await createProgramRow(id!, rows.length)
    bundle.reload()
  }

  return (
    <div>
      <Link
        to="/admin/meetings"
        className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline underline-offset-4"
      >
        ← All meetings
      </Link>

      {/* Meeting meta */}
      <Section title={`Meeting #${meeting.meeting_no}`}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Meeting No.">
            <input
              type="number"
              className={inputClass}
              defaultValue={meeting.meeting_no}
              onBlur={(e) => updateMeeting(meeting.id, { meeting_no: Number(e.target.value) })}
            />
          </Field>
          <Field label="Date">
            <input
              type="date"
              className={inputClass}
              defaultValue={meeting.date}
              onBlur={(e) => updateMeeting(meeting.id, { date: e.target.value })}
            />
          </Field>
          <Field label="Theme">
            <input
              className={inputClass}
              defaultValue={meeting.theme ?? ''}
              onBlur={(e) => updateMeeting(meeting.id, { theme: e.target.value })}
            />
          </Field>
          <Field label="Status">
            <select
              className={inputClass}
              defaultValue={meeting.status}
              onChange={(e) => updateMeeting(meeting.id, { status: e.target.value as never })}
            >
              <option value="scheduled">Scheduled</option>
              <option value="no_meeting">No meeting</option>
              <option value="special">Special</option>
            </select>
          </Field>
          <Field label="Question" className="sm:col-span-2">
            <input
              className={inputClass}
              defaultValue={meeting.question ?? ''}
              onBlur={(e) => updateMeeting(meeting.id, { question: e.target.value })}
            />
          </Field>
          <Field label="Attend members">
            <input
              type="number"
              className={inputClass}
              defaultValue={meeting.attend_members ?? ''}
              onBlur={(e) =>
                updateMeeting(meeting.id, { attend_members: e.target.value ? Number(e.target.value) : null })
              }
            />
          </Field>
          <Field label="Attend guests">
            <input
              type="number"
              className={inputClass}
              defaultValue={meeting.attend_guests ?? ''}
              onBlur={(e) =>
                updateMeeting(meeting.id, { attend_guests: e.target.value ? Number(e.target.value) : null })
              }
            />
          </Field>
        </div>
      </Section>

      {/* Program builder */}
      <Section title="Program">
        <div className="space-y-3">
          {rows.map((row, i) => (
            <div key={row.id}>
              <RowEditor
                row={row}
                people={people.data ?? []}
                meetingId={id}
                speeches={speeches}
                assigneeValue={assigneeFor(row.id)}
                onChanged={bundle.reload}
              />
              {/* Reorder buttons wired here (RowEditor's are presentational). */}
              <div className="flex gap-2 justify-end mt-2">
                <button
                  className={secondaryBtnClass}
                  disabled={i === 0}
                  onClick={() => move('up', i)}
                >
                  Move up
                </button>
                <button
                  className={secondaryBtnClass}
                  disabled={i === rows.length - 1}
                  onClick={() => move('down', i)}
                >
                  Move down
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={addRow}
          className={`${secondaryBtnClass} mt-4 min-h-11 px-4 py-2.5 text-sm`}
        >
          + Add program row
        </button>
      </Section>

      {/* Awards */}
      <Section title="Last-meeting Recap / Awards">
        <div className="grid sm:grid-cols-2 gap-3">
          {(
            [
              ['recap_heading', 'Recap heading'],
              ['best_speaker', 'Best Speaker'],
              ['best_evaluator', 'Best Evaluator'],
              ['best_topics_speaker', 'Best Topics Speaker'],
              ['best_session_master', 'Best Session Master'],
            ] as const
          ).map(([field, label]) => (
            <Field key={field} label={label}>
              <input
                className={inputClass}
                defaultValue={(award?.[field] as string) ?? ''}
                disabled={saving}
                onBlur={async (e) => {
                  setSaving(true)
                  await upsertAward(meeting.id, { [field]: e.target.value })
                  setSaving(false)
                  bundle.reload()
                }}
              />
            </Field>
          ))}
        </div>
      </Section>

      {/* Featured */}
      <Section title="Featured Block">
        <div className="grid gap-3">
          <Field label='Title (format: "Eyebrow|Person line")'>
            <input
              className={inputClass}
              defaultValue={featured?.title ?? ''}
              onBlur={(e) => upsertFeatured(meeting.id, { title: e.target.value }).then(bundle.reload)}
            />
          </Field>
          <Field label="Credentials (one per line)">
            <textarea
              className={inputClass}
              rows={3}
              defaultValue={(featured?.credentials ?? []).join('\n')}
              onBlur={(e) =>
                upsertFeatured(meeting.id, {
                  credentials: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                }).then(bundle.reload)
              }
            />
          </Field>
          <Field label="Description">
            <textarea
              className={inputClass}
              rows={4}
              defaultValue={featured?.description ?? ''}
              onBlur={(e) => upsertFeatured(meeting.id, { description: e.target.value }).then(bundle.reload)}
            />
          </Field>
        </div>
      </Section>
    </div>
  )
}
