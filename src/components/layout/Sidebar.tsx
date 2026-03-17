import { useAppStore } from '@/store/useAppStore'
import { ChartTypePicker } from '@/components/controls/ChartTypePicker'
import { AxisSelector } from '@/components/controls/AxisSelector'
import { ColumnManager } from '@/components/controls/ColumnManager'
import { FilterPanel } from '@/components/controls/FilterPanel'
import { PaletteSelector } from '@/components/controls/PaletteSelector'
import { BarChart2, RefreshCw } from 'lucide-react'

export function Sidebar() {
  const { fileName, filteredData, rawData, reset } = useAppStore()

  return (
    <div className="flex flex-col h-full p-4 gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-[hsl(var(--primary))]" />
          <span className="font-semibold text-sm truncate max-w-[160px]" title={fileName ?? ''}>
            {fileName ?? 'CSV Visualizer'}
          </span>
        </div>
        <button
          onClick={reset}
          className="p-1.5 rounded-md hover:bg-[hsl(var(--accent))] transition-colors"
          title="Load new file"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Row count */}
      <p className="text-xs text-[hsl(var(--muted-foreground))]">
        {filteredData.length.toLocaleString()} / {rawData.length.toLocaleString()} rows
      </p>

      <div className="flex flex-col gap-5 flex-1">
        <ChartTypePicker />
        <div className="h-px bg-[hsl(var(--border))]" />
        <AxisSelector />
        <div className="h-px bg-[hsl(var(--border))]" />
        <FilterPanel />
        <div className="h-px bg-[hsl(var(--border))]" />
        <ColumnManager />
        <div className="h-px bg-[hsl(var(--border))]" />
        <PaletteSelector />
      </div>
    </div>
  )
}
