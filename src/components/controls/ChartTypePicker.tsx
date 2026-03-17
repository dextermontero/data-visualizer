import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'
import type { ChartType } from '@/types'
import { BarChart2, LineChart, PieChart, ScatterChart } from 'lucide-react'

const CHART_TYPES: { type: ChartType; label: string; Icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { type: 'bar', label: 'Bar', Icon: BarChart2 },
  { type: 'line', label: 'Line', Icon: LineChart },
  { type: 'pie', label: 'Pie', Icon: PieChart },
  { type: 'scatter', label: 'Scatter', Icon: ScatterChart },
]

export function ChartTypePicker() {
  const { activeChartType, setChartType } = useAppStore()

  return (
    <div>
      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-2">
        Chart type
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {CHART_TYPES.map(({ type, label, Icon }) => (
          <button
            key={type}
            onClick={() => setChartType(type)}
            aria-pressed={activeChartType === type}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]',
              activeChartType === type
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                : 'bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] hover:bg-[hsl(var(--accent))]',
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
