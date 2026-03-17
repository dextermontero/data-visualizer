import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { PALETTES } from './palettes'
import type { PaletteName } from '@/types'

interface Props {
  data: Record<string, unknown>[]
  xAxis: string
  yAxes: string[]
  palette: PaletteName
}

export function BarChartView({ data, xAxis, yAxes, palette }: Props) {
  const colors = PALETTES[palette]
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 24, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-[hsl(var(--border))]" />
        <XAxis dataKey={xAxis} tick={{ fontSize: 11 }} tickLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        {yAxes.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {yAxes.map((y, i) => (
          <Bar key={y} dataKey={y} fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
