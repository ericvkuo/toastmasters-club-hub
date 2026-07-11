import { useState } from 'react'
import { getPeople } from '@/data/api'
import { createPerson, updatePerson, deleteById, uploadFile } from '@/data/admin'
import { useAsync } from '@/lib/useAsync'
import type { Person } from '@/lib/types'
import Avatar from '@/components/Avatar'

const inputClass =
  'w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none'
const checkboxClass = 'h-4 w-4 rounded border-brand-ink/25 text-brand focus:ring-2 focus:ring-brand/25'

function PersonRow({ person, onChanged }: { person: Person; onChanged: () => void }) {
  const [p, setP] = useState(person)
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<Person>) => setP((prev) => ({ ...prev, ...patch }))

  async function save() {
    setBusy(true)
    try {
      await updatePerson(p.id, {
        display_name_en: p.display_name_en,
        display_name_zh: p.display_name_zh,
        bio: p.bio,
        email: p.email,
        is_active: p.is_active,
        sort_order: p.sort_order,
      })
      onChanged()
    } finally {
      setBusy(false)
    }
  }

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const url = await uploadFile('headshots', file)
      await updatePerson(p.id, { headshot_url: url })
      set({ headshot_url: url })
      onChanged()
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!confirm(`Delete ${p.display_name_en}?`)) return
    await deleteById('people', p.id)
    onChanged()
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-brand-ink/10 bg-brand-surface p-4 shadow-sm sm:flex-row sm:p-5">
      <div className="flex flex-row items-center gap-3 sm:flex-col sm:gap-2">
        <Avatar name={p.display_name_en} src={p.headshot_url} size={64} />
        <label className="text-xs font-semibold text-brand cursor-pointer hover:underline underline-offset-4">
          Upload
          <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
        </label>
      </div>
      <div className="flex-1 grid sm:grid-cols-2 gap-3">
        <input
          className={inputClass}
          value={p.display_name_en}
          onChange={(e) => set({ display_name_en: e.target.value })}
          placeholder="Name (EN)"
        />
        <input
          className={inputClass}
          value={p.display_name_zh ?? ''}
          onChange={(e) => set({ display_name_zh: e.target.value })}
          placeholder="Name (ZH)"
        />
        <input
          className={inputClass}
          type="email"
          value={p.email ?? ''}
          onChange={(e) => set({ email: e.target.value })}
          placeholder="Sign-in email (allowlist)"
        />
        <input
          className={inputClass}
          value={p.bio ?? ''}
          onChange={(e) => set({ bio: e.target.value })}
          placeholder="Short bio"
        />
        <label className="flex items-center gap-2 text-sm text-brand-ink">
          <input
            type="checkbox"
            className={checkboxClass}
            checked={p.is_active}
            onChange={(e) => set({ is_active: e.target.checked })}
          />
          Active
        </label>
        <label className="flex items-center gap-2 text-sm text-brand-ink">
          Order
          <input
            type="number"
            className={`${inputClass} w-20`}
            value={p.sort_order}
            onChange={(e) => set({ sort_order: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="flex gap-2 sm:flex-col">
        <button
          onClick={save}
          disabled={busy}
          className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50 sm:flex-none"
        >
          Save
        </button>
        <button
          onClick={remove}
          className="inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-brand-surface px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 sm:flex-none"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default function Roster() {
  const people = useAsync(() => getPeople(), [])
  const [adding, setAdding] = useState(false)

  async function add() {
    setAdding(true)
    try {
      await createPerson({ sort_order: (people.data?.length ?? 0) + 1 })
      people.reload()
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <p className="text-sm text-brand-muted">
          {people.data?.length ?? 0} people. The roster powers the Members page and role pick-lists.
        </p>
        <button
          onClick={add}
          disabled={adding}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand/90 disabled:opacity-50"
        >
          + Add person
        </button>
      </div>
      {people.loading && (
        <p className="py-12 text-center text-sm text-brand-muted">Loading…</p>
      )}
      <div className="space-y-3">
        {(people.data ?? []).map((p) => (
          <PersonRow key={p.id} person={p} onChanged={people.reload} />
        ))}
      </div>
    </div>
  )
}
