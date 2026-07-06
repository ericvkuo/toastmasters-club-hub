import { getOfficerTeam, getTimeControl, getSocials, getUpcoming, getPeople } from '@/data/api'
import {
  updateOfficer,
  createOfficer,
  updateTimeControl,
  updateSocial,
  createUpcoming,
  updateUpcoming,
  uploadFile,
  deleteById,
} from '@/data/admin'
import { useAsync } from '@/lib/useAsync'
import PersonPicker from '@/components/PersonPicker'

const inputClass =
  'w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none'
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-brand-muted'
const primaryBtnClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50'
const destructiveBtnClass =
  'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50'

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

function PickerField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      {children}
    </div>
  )
}

export default function ClubSettings() {
  const officers = useAsync(() => getOfficerTeam(), [])
  const time = useAsync(() => getTimeControl(), [])
  const socials = useAsync(() => getSocials(), [])
  const upcoming = useAsync(() => getUpcoming(), [])
  const people = useAsync(() => getPeople(), [])

  return (
    <div>
      {/* Officer team */}
      <Section title="Officer Team">
        <div className="space-y-3">
          {(officers.data ?? []).map((o) => (
            <div
              key={o.id}
              className="grid gap-3 rounded-lg border border-brand-ink/10 p-4 sm:grid-cols-4 sm:items-end"
            >
              <Field label="Role label">
                <input
                  className={inputClass}
                  defaultValue={o.role_label}
                  placeholder="Role label"
                  onBlur={(e) => updateOfficer(o.id, { role_label: e.target.value })}
                />
              </Field>
              <PickerField label="Lead">
                <PersonPicker
                  people={people.data ?? []}
                  personId={o.lead_person_id}
                  personName={o.lead_name}
                  placeholder="Lead"
                  onChange={(v) =>
                    updateOfficer(o.id, { lead_person_id: v.personId, lead_name: v.personName ?? '' }).then(officers.reload)
                  }
                />
              </PickerField>
              <PickerField label="Deputy">
                <PersonPicker
                  people={people.data ?? []}
                  personId={o.deputy_person_id}
                  personName={o.deputy_name}
                  placeholder="Deputy"
                  onChange={(v) =>
                    updateOfficer(o.id, { deputy_person_id: v.personId, deputy_name: v.personName ?? '' }).then(officers.reload)
                  }
                />
              </PickerField>
              <div className="flex sm:justify-end">
                <button
                  className={destructiveBtnClass}
                  onClick={() => deleteById('officer_team', o.id).then(officers.reload)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          className={`${primaryBtnClass} mt-4`}
          onClick={() =>
            createOfficer({ sort_order: (officers.data?.length ?? 0) + 1 }).then(officers.reload)
          }
        >
          + Add officer role
        </button>
      </Section>

      {/* Time control */}
      <Section title="Time Control Rules">
        <div className="space-y-3">
          {(time.data ?? []).map((t) => (
            <div
              key={t.id}
              className="grid gap-3 rounded-lg border border-brand-ink/10 p-4 sm:grid-cols-6 sm:items-end"
            >
              <Field label="Category" className="sm:col-span-2">
                <input
                  className={inputClass}
                  defaultValue={t.category}
                  onBlur={(e) => updateTimeControl(t.id, { category: e.target.value })}
                />
              </Field>
              <Field label="Green">
                <input
                  className={inputClass}
                  defaultValue={t.green ?? ''}
                  placeholder="Green"
                  onBlur={(e) => updateTimeControl(t.id, { green: e.target.value })}
                />
              </Field>
              <Field label="Yellow">
                <input
                  className={inputClass}
                  defaultValue={t.yellow ?? ''}
                  placeholder="Yellow"
                  onBlur={(e) => updateTimeControl(t.id, { yellow: e.target.value })}
                />
              </Field>
              <Field label="Red">
                <input
                  className={inputClass}
                  defaultValue={t.red ?? ''}
                  placeholder="Red"
                  onBlur={(e) => updateTimeControl(t.id, { red: e.target.value })}
                />
              </Field>
              <Field label="Bell">
                <input
                  className={inputClass}
                  defaultValue={t.bell ?? ''}
                  placeholder="Bell"
                  onBlur={(e) => updateTimeControl(t.id, { bell: e.target.value })}
                />
              </Field>
            </div>
          ))}
        </div>
      </Section>

      {/* Socials + QR uploads */}
      <Section title="Socials & QR Codes">
        <div className="space-y-3">
          {(socials.data ?? []).map((s) => (
            <div
              key={s.id}
              className="grid gap-3 rounded-lg border border-brand-ink/10 p-4 sm:grid-cols-4 sm:items-end"
            >
              <div className="text-sm font-semibold text-brand-ink">{s.kind}</div>
              <Field label="Label">
                <input
                  className={inputClass}
                  defaultValue={s.label ?? ''}
                  placeholder="Label"
                  onBlur={(e) => updateSocial(s.id, { label: e.target.value })}
                />
              </Field>
              <Field label="URL">
                <input
                  className={inputClass}
                  defaultValue={s.url ?? ''}
                  placeholder="URL"
                  onBlur={(e) => updateSocial(s.id, { url: e.target.value })}
                />
              </Field>
              <label className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand/5">
                {s.qr_image_url ? 'Replace QR' : 'Upload QR'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const url = await uploadFile('assets', file, 'qr/')
                    await updateSocial(s.id, { qr_image_url: url })
                    socials.reload()
                  }}
                />
              </label>
            </div>
          ))}
        </div>
      </Section>

      {/* Upcoming events */}
      <Section title="Upcoming Events">
        <div className="space-y-3">
          {(upcoming.data ?? []).map((e) => (
            <div
              key={e.id}
              className="grid gap-3 rounded-lg border border-brand-ink/10 p-4 sm:grid-cols-4 sm:items-end"
            >
              <Field label="Date">
                <input
                  type="date"
                  className={inputClass}
                  defaultValue={e.date}
                  onBlur={(ev) => updateUpcoming(e.id, { date: ev.target.value })}
                />
              </Field>
              <Field label="Label" className="sm:col-span-2">
                <input
                  className={inputClass}
                  defaultValue={e.label}
                  placeholder="Label"
                  onBlur={(ev) => updateUpcoming(e.id, { label: ev.target.value })}
                />
              </Field>
              <div className="flex sm:justify-end">
                <button
                  className={destructiveBtnClass}
                  onClick={() => deleteById('upcoming_events', e.id).then(upcoming.reload)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          className={`${primaryBtnClass} mt-4`}
          onClick={() => createUpcoming({}).then(upcoming.reload)}
        >
          + Add event
        </button>
      </Section>

      <Section title="Logo & Poster Uploads">
        <p className="text-sm text-brand-muted mb-3">
          Upload shared assets to the{' '}
          <code className="rounded bg-surface-muted px-1 py-0.5 text-xs">assets</code> bucket. Copy the
          returned URL into your config (logoPath) or use it where needed.
        </p>
        <UploadField />
      </Section>
    </div>
  )
}

function UploadField() {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand-ink/15 bg-brand-surface px-4 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand/5">
      Upload asset…
      <input
        type="file"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          const url = await uploadFile('assets', file)
          alert(`Uploaded. Public URL:\n${url}`)
        }}
      />
    </label>
  )
}
