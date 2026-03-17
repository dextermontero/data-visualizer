import type { ColumnDef, ColumnType } from '@/types'
import { isNullish } from './utils'

const DATE_RE = /^\d{4}-\d{2}-\d{2}(T.*)?$|^\d{1,2}\/\d{1,2}\/\d{2,4}$/

function detectType(values: unknown[]): ColumnType {
  const nonNull = values.filter((v) => !isNullish(v))
  if (nonNull.length === 0) return 'categorical'

  const numericCount = nonNull.filter((v) => !isNaN(Number(v))).length
  if (numericCount / nonNull.length > 0.8) return 'numeric'

  const dateCount = nonNull.filter((v) => DATE_RE.test(String(v)) && !isNaN(Date.parse(String(v)))).length
  if (dateCount / nonNull.length > 0.8) return 'date'

  return 'categorical'
}

export function buildColumnDefs(
  data: Record<string, unknown>[],
  headers: string[],
): ColumnDef[] {
  return headers.map((key) => {
    const values = data.map((row) => row[key])
    const nonNull = values.filter((v) => !isNullish(v))
    const nullCount = values.length - nonNull.length
    const detectedType = detectType(values)
    return {
      key,
      label: key,
      detectedType,
      effectiveType: detectedType,
      nullCount,
      sampleValues: nonNull.slice(0, 5),
    }
  })
}
