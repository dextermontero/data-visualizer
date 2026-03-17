import type { FilterRule } from '@/types'
import { isNullish } from './utils'

export function applyFilters(
  data: Record<string, unknown>[],
  filters: FilterRule[],
): Record<string, unknown>[] {
  if (filters.length === 0) return data
  return data.filter((row) =>
    filters.every((f) => {
      const val = row[f.column]
      switch (f.operator) {
        case 'equals': return String(val) === String(f.value)
        case 'contains': return String(val).toLowerCase().includes(String(f.value).toLowerCase())
        case 'gt': return Number(val) > Number(f.value)
        case 'lt': return Number(val) < Number(f.value)
        case 'in': return Array.isArray(f.value) && (f.value as unknown[]).includes(val)
        case 'between': {
          const [min, max] = f.value as [number, number]
          const n = Number(val)
          return n >= min && n <= max
        }
        default: return true
      }
    }),
  )
}

export function deriveChartData(
  data: Record<string, unknown>[],
  xAxis: string,
  yAxes: string[],
): Record<string, unknown>[] {
  return data
    .filter((row) => !isNullish(row[xAxis]))
    .map((row) => {
      const entry: Record<string, unknown> = { [xAxis]: row[xAxis] }
      yAxes.forEach((y) => {
        if (isNullish(row[y])) {
          entry[y] = null
        } else {
          const n = Number(row[y])
          entry[y] = isNaN(n) ? null : n
        }
      })
      return entry
    })
    .filter((row) => yAxes.some((y) => row[y] !== null))
}
