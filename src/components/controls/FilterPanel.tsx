import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { FilterRule } from '@/types'
import { nanoid } from 'nanoid'

export function FilterPanel() {
  const { visibleColumns, filters, addFilter, removeFilter, clearFilters } = useAppStore()
  const [col, setCol] = useState('')
  const [op, setOp] = useState<FilterRule['operator']>('contains')
  const [val, setVal] = useState('')

  const addRule = () => {
    if (!col || !val) return
    const rule: FilterRule = { id: nanoid(), column: col, operator: op, value: val }
    addFilter(rule)
    setVal('')
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
          Filters
        </p>
        {filters.length > 0 && (
          <button onClick={clearFilters} className="text-xs text-[hsl(var(--destructive))] hover:underline">
            Clear all
          </button>
        )}
      </div>

      {/* Active filters */}
      {filters.map((f) => (
        <div
          key={f.id}
          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-[hsl(var(--secondary))] text-xs"
        >
          <span className="truncate">
            <span className="font-medium">{f.column}</span>{' '}
            <span className="text-[hsl(var(--muted-foreground))]">{f.operator}</span>{' '}
            <span className="font-medium">{String(f.value)}</span>
          </span>
          <button onClick={() => removeFilter(f.id)} aria-label="Remove filter">
            <X className="w-3 h-3 shrink-0" />
          </button>
        </div>
      ))}

      {/* Add filter */}
      <div className="flex flex-col gap-1.5">
        <select
          value={col}
          onChange={(e) => setCol(e.target.value)}
          className="w-full text-xs rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))]"
        >
          <option value="">Column…</option>
          {visibleColumns.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>

        <select
          value={op}
          onChange={(e) => setOp(e.target.value as FilterRule['operator'])}
          className="w-full text-xs rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))]"
        >
          <option value="contains">contains</option>
          <option value="equals">equals</option>
          <option value="gt">greater than</option>
          <option value="lt">less than</option>
        </select>

        <div className="flex gap-1.5">
          <input
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addRule()}
            placeholder="Value…"
            className={cn(
              'flex-1 text-xs rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))]',
              'px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))]',
            )}
          />
          <button
            onClick={addRule}
            disabled={!col || !val}
            className="p-1.5 rounded bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] disabled:opacity-40 hover:opacity-90 transition-opacity"
            aria-label="Add filter"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
