import { useAppStore } from '@/store/useAppStore'
import { deriveChartData } from '@/lib/deriveChartData'
import { exportChartAsPNG } from '@/lib/exportChart'
import { BarChartView } from './BarChartView'
import { LineChartView } from './LineChartView'
import { PieChartView } from './PieChartView'
import { ScatterChartView } from './ScatterChartView'
import { Download } from 'lucide-react'
import { cn } from '@/lib/utils'

const CHART_ID = 'chart-export-target'

export function ChartContainer() {
  const { activeChartType, xAxis, yAxes, filteredData, activePalette } = useAppStore()

  const ready = xAxis && yAxes.length > 0 && filteredData.length > 0
  const chartData = ready ? deriveChartData(filteredData, xAxis!, yAxes) : []

  const handleExport = () => exportChartAsPNG(CHART_ID, activeChartType)

  const chartProps = { data: chartData, xAxis: xAxis!, yAxes, palette: activePalette }

  return (
    <div className="flex flex-col h-full gap-2 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          {filteredData.length.toLocaleString()} data points
        </p>
        {ready && (
          <button
            onClick={handleExport}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              'bg-[hsl(var(--secondary))] hover:bg-[hsl(var(--accent))] text-[hsl(var(--secondary-foreground))]',
            )}
            aria-label="Export chart as PNG"
          >
            <Download className="w-3.5 h-3.5" />
            Export PNG
          </button>
        )}
      </div>

      <div
        id={CHART_ID}
        className={cn(
          'flex-1 rounded-xl bg-[hsl(var(--card))] border border-[hsl(var(--border))] p-4',
          'min-h-[300px]',
        )}
        role="img"
        aria-label={`${activeChartType} chart`}
      >
        {!ready ? (
          <div className="flex items-center justify-center h-full text-[hsl(var(--muted-foreground))] text-sm">
            Select X and Y axes to render a chart.
          </div>
        ) : (
          <>
            {activeChartType === 'bar' && <BarChartView {...chartProps} />}
            {activeChartType === 'line' && <LineChartView {...chartProps} />}
            {activeChartType === 'pie' && <PieChartView {...chartProps} />}
            {activeChartType === 'scatter' && <ScatterChartView {...chartProps} />}
          </>
        )}
      </div>
    </div>
  )
}
