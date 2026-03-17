import { useAppStore } from '@/store/useAppStore'

export function AxisSelector() {
  const { visibleColumns, xAxis, yAxes, setXAxis, setYAxes, activeChartType } = useAppStore()

  const multiY = activeChartType === 'bar' || activeChartType === 'line'
  const numericColumns = visibleColumns.filter((c) => c.effectiveType === 'numeric')

  const toggleY = (key: string) => {
    if (yAxes.includes(key)) {
      setYAxes(yAxes.filter((k) => k !== key))
    } else if (yAxes.length < 5) {
      setYAxes([...yAxes, key])
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
        Axes
      </p>

      {/* X Axis — all columns */}
      <div>
        <label className="text-xs font-medium mb-1 block">X Axis</label>
        <select
          value={xAxis ?? ''}
          onChange={(e) => setXAxis(e.target.value)}
          className="w-full text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
        >
          <option value="">— select —</option>
          {visibleColumns.map((c) => (
            <option key={c.key} value={c.key}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Y Axis — numeric columns only */}
      <div>
        <label className="text-xs font-medium mb-1 block">
          Y Axis{' '}
          <span className="text-[hsl(var(--muted-foreground))]">
            {multiY ? '(up to 5, numeric)' : '(numeric)'}
          </span>
        </label>
        {numericColumns.length === 0 ? (
          <p className="text-xs text-[hsl(var(--muted-foreground))] italic">No numeric columns detected.</p>
        ) : multiY ? (
          <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
            {numericColumns.map((c) => (
              <label key={c.key} className="flex items-center gap-2 text-sm cursor-pointer group">
                <input
                  type="checkbox"
                  checked={yAxes.includes(c.key)}
                  onChange={() => toggleY(c.key)}
                  disabled={!yAxes.includes(c.key) && yAxes.length >= 5}
                  className="accent-[hsl(var(--primary))]"
                />
                <span className="group-hover:text-[hsl(var(--foreground))] transition-colors">{c.label}</span>
              </label>
            ))}
          </div>
        ) : (
          <select
            value={yAxes[0] ?? ''}
            onChange={(e) => setYAxes(e.target.value ? [e.target.value] : [])}
            className="w-full text-sm rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
          >
            <option value="">— select —</option>
            {numericColumns.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
