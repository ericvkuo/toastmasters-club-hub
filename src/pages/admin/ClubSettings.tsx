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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border rounded-lg p-5 mb-5">
      <h2 className="font-heading font-bold text-brand mb-3">{title}</h2>
      {children}
    </section>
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
            <div key={o.id} className="grid sm:grid-cols-4 gap-2 items-start border rounded p-3">
              <input
                className="border rounded px-2 py-1 text-sm"
                defaultValue={o.role_label}
                placeholder="Role label"
                onBlur={(e) => updateOfficer(o.id, { role_label: e.target.value })}
              />
              <PersonPicker
                people={people.data ?? []}
                personId={o.lead_person_id}
                personName={o.lead_name}
                placeholder="Lead"
                onChange={(v) =>
                  updateOfficer(o.id, { lead_person_id: v.personId, lead_name: v.personName ?? '' }).then(officers.reload)
                }
              />
              <PersonPicker
                people={people.data ?? []}
                personId={o.deputy_person_id}
                personName={o.deputy_name}
                placeholder="Deputy"
                onChange={(v) =>
                  updateOfficer(o.id, { deputy_person_id: v.personId, deputy_name: v.personName ?? '' }).then(officers.reload)
                }
              />
              <button
                className="text-red-600 text-sm hover:underline"
                onClick={() => deleteById('officer_team', o.id).then(officers.reload)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
        <button
          className="mt-3 bg-brand text-white text-sm rounded px-3 py-1.5"
          onClick={() =>
            createOfficer({ sort_order: (officers.data?.length ?? 0) + 1 }).then(officers.reload)
          }
        >
          + Add officer role
        </button>
      </Section>

      {/* Time control */}
      <Section title="Time Control Rules">
        <div className="space-y-2">
          {(time.data ?? []).map((t) => (
            <div key={t.id} className="grid sm:grid-cols-6 gap-2 items-center">
              <input className="border rounded px-2 py-1 text-sm sm:col-span-2" defaultValue={t.category}
                onBlur={(e) => updateTimeControl(t.id, { category: e.target.value })} />
              <input className="border rounded px-2 py-1 text-sm" defaultValue={t.green ?? ''} placeholder="Green"
                onBlur={(e) => updateTimeControl(t.id, { green: e.target.value })} />
              <input className="border rounded px-2 py-1 text-sm" defaultValue={t.yellow ?? ''} placeholder="Yellow"
                onBlur={(e) => updateTimeControl(t.id, { yellow: e.target.value })} />
              <input className="border rounded px-2 py-1 text-sm" defaultValue={t.red ?? ''} placeholder="Red"
                onBlur={(e) => updateTimeControl(t.id, { red: e.target.value })} />
              <input className="border rounded px-2 py-1 text-sm" defaultValue={t.bell ?? ''} placeholder="Bell"
                onBlur={(e) => updateTimeControl(t.id, { bell: e.target.value })} />
            </div>
          ))}
        </div>
      </Section>

      {/* Socials + QR uploads */}
      <Section title="Socials & QR Codes">
        <div className="space-y-2">
          {(socials.data ?? []).map((s) => (
            <div key={s.id} className="grid sm:grid-cols-4 gap-2 items-center">
              <span className="text-sm font-medium">{s.kind}</span>
              <input className="border rounded px-2 py-1 text-sm" defaultValue={s.label ?? ''} placeholder="Label"
                onBlur={(e) => updateSocial(s.id, { label: e.target.value })} />
              <input className="border rounded px-2 py-1 text-sm" defaultValue={s.url ?? ''} placeholder="URL"
                onBlur={(e) => updateSocial(s.id, { url: e.target.value })} />
              <label className="text-xs text-brand cursor-pointer hover:underline">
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
        <div className="space-y-2">
          {(upcoming.data ?? []).map((e) => (
            <div key={e.id} className="grid sm:grid-cols-4 gap-2 items-center">
              <input type="date" className="border rounded px-2 py-1 text-sm" defaultValue={e.date}
                onBlur={(ev) => updateUpcoming(e.id, { date: ev.target.value })} />
              <input className="border rounded px-2 py-1 text-sm sm:col-span-2" defaultValue={e.label} placeholder="Label"
                onBlur={(ev) => updateUpcoming(e.id, { label: ev.target.value })} />
              <button className="text-red-600 text-sm hover:underline"
                onClick={() => deleteById('upcoming_events', e.id).then(upcoming.reload)}>
                Delete
              </button>
            </div>
          ))}
        </div>
        <button className="mt-3 bg-brand text-white text-sm rounded px-3 py-1.5"
          onClick={() => createUpcoming({}).then(upcoming.reload)}>
          + Add event
        </button>
      </Section>

      <Section title="Logo & Poster Uploads">
        <p className="text-sm text-gray-600 mb-2">
          Upload shared assets to the <code>assets</code> bucket. Copy the returned URL into
          your config (logoPath) or use it where needed.
        </p>
        <UploadField />
      </Section>
    </div>
  )
}

function UploadField() {
  return (
    <label className="inline-block text-sm text-brand cursor-pointer hover:underline">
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
