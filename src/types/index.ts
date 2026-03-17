export type ChartType = 'bar' | 'line' | 'pie' | 'scatter'
export type ColumnType = 'numeric' | 'date' | 'categorical'
export type PaletteName = 'default' | 'pastel' | 'bold'

export interface ColumnDef {
  key: string
  label: string
  detectedType: ColumnType
  effectiveType: ColumnType
  nullCount: number
  sampleValues: unknown[]
}

export interface FilterRule {
  id: string
  column: string
  operator: 'equals' | 'contains' | 'gt' | 'lt' | 'between' | 'in'
  value: unknown
}
