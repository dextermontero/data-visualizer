import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { PALETTES } from './palettes'
import type { PaletteName } from '@/types'

interface Props {
  data: Record<string, unknown>[]
  xAxis: string
  yAxes: string[]
  palette: PaletteName
}

export function ScatterChartView({ data, xAxis, yAxes, palette }: Props) {
  const colors = PALETTES[palette]
  const yKey = yAxes[0]
  if (!yKey) return null

  const scatterData = data
    .filter((row) => row[xAxis] !== null && row[yKey] !== null)
    .map((row) => ({ x: Number(row[xAxis]), y: Number(row[yKey]) }))
    .filter((d) => !isNaN(d.x) && !isNaN(d.y))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 8, right: 24, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-[hsl(var(--border))]" />
        <XAxis dataKey="x" name={xAxis} tick={{ fontSize: 11 }} tickLine={false} type="number" />
        <YAxis dataKey="y" name={yKey} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} type="number" />
        <Tooltip
          cursor={{ strokeDasharray: '3 3' }}
          contentStyle={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Scatter data={scatterData} fill={colors[0]} fillOpacity={0.7} />
      </ScatterChart>
    </ResponsiveContainer>
  )
}
