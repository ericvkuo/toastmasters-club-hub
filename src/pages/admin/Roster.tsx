import { useState } from 'react'
import { getPeople } from '@/data/api'
import { createPerson, updatePerson, deleteById, uploadFile } from '@/data/admin'
import { useAsync } from '@/lib/useAsync'
import type { Person } from '@/lib/types'
import Avatar from '@/components/Avatar'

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
    <div className="bg-white border rounded-lg p-4 flex flex-col sm:flex-row gap-4">
      <div className="flex flex-col items-center gap-2">
        <Avatar name={p.display_name_en} src={p.headshot_url} size={64} />
        <label className="text-xs text-brand cursor-pointer hover:underline">
          Upload
          <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
        </label>
      </div>
      <div className="flex-1 grid sm:grid-cols-2 gap-2">
        <input
          className="border rounded px-2 py-1 text-sm"
          value={p.display_name_en}
          onChange={(e) => set({ display_name_en: e.target.value })}
          placeholder="Name (EN)"
        />
        <input
          className="border rounded px-2 py-1 text-sm"
          value={p.display_name_zh ?? ''}
          onChange={(e) => set({ display_name_zh: e.target.value })}
          placeholder="Name (ZH)"
        />
        <input
          className="border rounded px-2 py-1 text-sm sm:col-span-2"
          value={p.bio ?? ''}
          onChange={(e) => set({ bio: e.target.value })}
          placeholder="Short bio"
        />
        <label className="text-sm flex items-center gap-2">
          <input
            type="checkbox"
            checked={p.is_active}
            onChange={(e) => set({ is_active: e.target.checked })}
          />
          Active
        </label>
        <label className="text-sm flex items-center gap-2">
          Order
          <input
            type="number"
            className="border rounded px-2 py-1 w-20"
            value={p.sort_order}
            onChange={(e) => set({ sort_order: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="flex sm:flex-col gap-2">
        <button
          onClick={save}
          disabled={busy}
          className="bg-brand text-white text-sm rounded px-3 py-1.5 disabled:opacity-50"
        >
          Save
        </button>
        <button
          onClick={remove}
          className="border border-red-300 text-red-600 text-sm rounded px-3 py-1.5 hover:bg-red-50"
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
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600">
          {people.data?.length ?? 0} people. The roster powers the Members page and role pick-lists.
        </p>
        <button
          onClick={add}
          disabled={adding}
          className="bg-brand text-white text-sm rounded px-3 py-1.5 disabled:opacity-50"
        >
          + Add person
        </button>
      </div>
      {people.loading && <p className="text-gray-500">Loading…</p>}
      <div className="space-y-3">
        {(people.data ?? []).map((p) => (
          <PersonRow key={p.id} person={p} onChanged={people.reload} />
        ))}
      </div>
    </div>
  )
}
