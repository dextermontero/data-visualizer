import { useAppStore } from '@/store/useAppStore'
import { cn, formatNumber, isNullish } from '@/lib/utils'

export function SummaryStats() {
  const { filteredData, visibleColumns } = useAppStore()

  const numericCols = visibleColumns.filter((c) => c.effectiveType === 'numeric').slice(0, 4)

  if (numericCols.length === 0) return null

  const stats = numericCols.map((col) => {
    const vals = filteredData
      .map((row) => row[col.key])
      .filter((v) => !isNullish(v) && !isNaN(Number(v)))
      .map(Number)

    if (vals.length === 0) return { col, min: null, max: null, mean: null }

    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    return { col, min, max, mean }
  })

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 py-3">
      {stats.map(({ col, min, max, mean }) => (
        <div
          key={col.key}
          className={cn(
            'flex flex-col gap-1 px-3 py-2 rounded-xl',
            'bg-[hsl(var(--card))] border border-[hsl(var(--border))]',
          )}
        >
          <p className="text-xs text-[hsl(var(--muted-foreground))] truncate font-medium">{col.label}</p>
          <div className="flex justify-between text-xs">
            <span className="text-[hsl(var(--muted-foreground))]">min</span>
            <span className="font-mono">{min !== null ? formatNumber(min) : '—'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[hsl(var(--muted-foreground))]">max</span>
            <span className="font-mono">{max !== null ? formatNumber(max) : '—'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[hsl(var(--muted-foreground))]">avg</span>
            <span className="font-mono">{mean !== null ? formatNumber(mean) : '—'}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
