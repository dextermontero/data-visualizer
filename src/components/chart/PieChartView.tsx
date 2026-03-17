import { ResponsiveContainer, PieChart, Pie, Tooltip, Legend } from 'recharts'
import type { PieLabelRenderProps } from 'recharts'
import { PALETTES } from './palettes'
import type { PaletteName } from '@/types'

interface Props {
  data: Record<string, unknown>[]
  xAxis: string
  yAxes: string[]
  palette: PaletteName
}

function renderLabel({ name, percent }: PieLabelRenderProps): string {
  return `${name ?? ''} (${(((percent as number) ?? 0) * 100).toFixed(0)}%)`
}

export function PieChartView({ data, xAxis, yAxes, palette }: Props) {
  const colors = PALETTES[palette]
  const yKey = yAxes[0]
  if (!yKey) return null

  const pieData = data
    .filter((row) => row[xAxis] !== null && row[xAxis] !== undefined)
    .slice(0, 20)
    .map((row) => ({
      name: String(row[xAxis]),
      value: Number(row[yKey]) || 0,
      fill: '',
    }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={pieData.map((d, i) => ({ ...d, fill: colors[i % colors.length] }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius="70%"
          label={renderLabel}
          labelLine={false}
        >
        </Pie>
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
