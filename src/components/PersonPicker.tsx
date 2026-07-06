import type { Person } from '@/lib/types'

/**
 * Assign a roster person OR free text. Emits { personId, personName }:
 *  - roster choice  -> { personId, personName: null }
 *  - free text      -> { personId: null, personName }
 *  - cleared        -> { personId: null, personName: null }
 */
export default function PersonPicker({
  people,
  personId,
  personName,
  onChange,
  placeholder = 'Unassigned',
}: {
  people: Person[]
  personId: string | null
  personName: string | null
  onChange: (v: { personId: string | null; personName: string | null }) => void
  placeholder?: string
}) {
  const FREE = '__free__'
  const selectValue = personId ?? (personName ? FREE : '')

  const controlCls =
    'w-full rounded-lg border border-brand-ink/15 bg-brand-surface px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted/70 transition focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none'

  return (
    <div className="flex flex-col gap-1.5">
      <select
        className={controlCls}
        value={selectValue}
        onChange={(e) => {
          const v = e.target.value
          if (v === '') onChange({ personId: null, personName: null })
          else if (v === FREE) onChange({ personId: null, personName: personName || '' })
          else onChange({ personId: v, personName: null })
        }}
      >
        <option value="">{placeholder}</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.display_name_en}
          </option>
        ))}
        <option value={FREE}>Free text…</option>
      </select>
      {selectValue === FREE && (
        <input
          className={controlCls}
          value={personName ?? ''}
          onChange={(e) => onChange({ personId: null, personName: e.target.value })}
          placeholder="Type a name (guest/visitor)"
        />
      )}
    </div>
  )
}
