import { useAppStore } from '@/store/useAppStore'
import { Eye, EyeOff } from 'lucide-react'
import type { ColumnType } from '@/types'

const TYPE_OPTIONS: ColumnType[] = ['numeric', 'date', 'categorical']

export function ColumnManager() {
  const { columns, hiddenColumns, toggleColumnVisibility, overrideColumnType, columnTypeOverrides } = useAppStore()

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
        Columns
      </p>
      <div className="flex flex-col gap-1 max-h-52 overflow-y-auto">
        {columns.map((col) => {
          const hidden = hiddenColumns.has(col.key)
          return (
            <div key={col.key} className="flex items-center gap-2 py-1">
              <button
                onClick={() => toggleColumnVisibility(col.key)}
                className="shrink-0 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
                aria-label={hidden ? `Show ${col.label}` : `Hide ${col.label}`}
              >
                {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <span className={`flex-1 text-xs truncate ${hidden ? 'line-through opacity-40' : ''}`}>
                {col.label}
              </span>
              <select
                value={columnTypeOverrides[col.key] ?? col.detectedType}
                onChange={(e) => overrideColumnType(col.key, e.target.value as ColumnType)}
                className="text-[10px] rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-1 py-0.5 focus:outline-none"
              >
                {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t.slice(0, 3)}</option>)}
              </select>
            </div>
          )
        })}
      </div>
    </div>
  )
}
