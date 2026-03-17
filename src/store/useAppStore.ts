import { create } from 'zustand'
import type { ChartType, ColumnDef, ColumnType, FilterRule, PaletteName } from '@/types'
import { applyFilters } from '@/lib/deriveChartData'

interface AppState {
  // Data
  rawData: Record<string, unknown>[]
  columns: ColumnDef[]
  fileName: string | null
  parseError: string | null
  isParsing: boolean

  // Chart config
  activeChartType: ChartType
  xAxis: string | null
  yAxes: string[]
  hiddenColumns: Set<string>
  columnTypeOverrides: Record<string, ColumnType>
  filters: FilterRule[]
  activePalette: PaletteName

  // UI
  theme: 'light' | 'dark'
  activeTab: 'chart' | 'table'

  // Derived
  filteredData: Record<string, unknown>[]
  visibleColumns: ColumnDef[]

  // Actions
  setRawData: (data: Record<string, unknown>[], columns: ColumnDef[], fileName: string) => void
  setParseError: (error: string) => void
  setIsParsing: (v: boolean) => void
  setChartType: (type: ChartType) => void
  setXAxis: (key: string) => void
  setYAxes: (keys: string[]) => void
  toggleColumnVisibility: (key: string) => void
  overrideColumnType: (key: string, type: ColumnType) => void
  addFilter: (rule: FilterRule) => void
  removeFilter: (id: string) => void
  clearFilters: () => void
  setPalette: (name: PaletteName) => void
  setTheme: (theme: 'light' | 'dark') => void
  setActiveTab: (tab: 'chart' | 'table') => void
  reset: () => void
}

function computeDerived(
  rawData: Record<string, unknown>[],
  columns: ColumnDef[],
  hiddenColumns: Set<string>,
  columnTypeOverrides: Record<string, ColumnType>,
  filters: FilterRule[],
) {
  const filteredData = applyFilters(rawData, filters)
  const visibleColumns = columns
    .filter((c) => !hiddenColumns.has(c.key))
    .map((c) => ({ ...c, effectiveType: columnTypeOverrides[c.key] ?? c.detectedType }))
  return { filteredData, visibleColumns }
}

const initialTheme = (): 'light' | 'dark' => {
  const stored = localStorage.getItem('theme')
  if (stored === 'dark' || stored === 'light') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useAppStore = create<AppState>((set, get) => ({
  rawData: [],
  columns: [],
  fileName: null,
  parseError: null,
  isParsing: false,
  activeChartType: 'bar',
  xAxis: null,
  yAxes: [],
  hiddenColumns: new Set(),
  columnTypeOverrides: {},
  filters: [],
  activePalette: 'default',
  theme: initialTheme(),
  activeTab: 'chart',
  filteredData: [],
  visibleColumns: [],

  setRawData(data, columns, fileName) {
    // Always start fresh when loading a new file — no stale hidden columns, overrides, or filters
    const emptyHidden = new Set<string>()
    const emptyOverrides: Record<string, ColumnType> = {}
    const emptyFilters: FilterRule[] = []
    const derived = computeDerived(data, columns, emptyHidden, emptyOverrides, emptyFilters)
    const numericCols = columns.filter((c) => c.detectedType === 'numeric')
    const firstNonNumeric = columns.find((c) => c.detectedType !== 'numeric')
    set({
      rawData: data,
      columns,
      fileName,
      parseError: null,
      isParsing: false,
      hiddenColumns: emptyHidden,
      columnTypeOverrides: emptyOverrides,
      filters: emptyFilters,
      xAxis: firstNonNumeric?.key ?? columns[0]?.key ?? null,
      yAxes: numericCols.slice(0, 1).map((c) => c.key),
      ...derived,
    })
  },

  setParseError(error) { set({ parseError: error, isParsing: false }) },
  setIsParsing(v) { set({ isParsing: v }) },

  setChartType(activeChartType) { set({ activeChartType }) },
  setXAxis(xAxis) { set({ xAxis }) },
  setYAxes(yAxes) { set({ yAxes }) },

  toggleColumnVisibility(key) {
    const { rawData, columns, columnTypeOverrides, filters } = get()
    const next = new Set(get().hiddenColumns)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    set({ hiddenColumns: next, ...computeDerived(rawData, columns, next, columnTypeOverrides, filters) })
  },

  overrideColumnType(key, type) {
    const { rawData, columns, hiddenColumns, filters } = get()
    const overrides = { ...get().columnTypeOverrides, [key]: type }
    set({ columnTypeOverrides: overrides, ...computeDerived(rawData, columns, hiddenColumns, overrides, filters) })
  },

  addFilter(rule) {
    const { rawData, columns, hiddenColumns, columnTypeOverrides } = get()
    const filters = [...get().filters, rule]
    set({ filters, ...computeDerived(rawData, columns, hiddenColumns, columnTypeOverrides, filters) })
  },

  removeFilter(id) {
    const { rawData, columns, hiddenColumns, columnTypeOverrides } = get()
    const filters = get().filters.filter((f) => f.id !== id)
    set({ filters, ...computeDerived(rawData, columns, hiddenColumns, columnTypeOverrides, filters) })
  },

  clearFilters() {
    const { rawData, columns, hiddenColumns, columnTypeOverrides } = get()
    set({ filters: [], ...computeDerived(rawData, columns, hiddenColumns, columnTypeOverrides, []) })
  },

  setPalette(activePalette) { set({ activePalette }) },

  setTheme(theme) {
    localStorage.setItem('theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
    set({ theme })
  },

  setActiveTab(activeTab) { set({ activeTab }) },

  reset() {
    set({
      rawData: [], columns: [], fileName: null, parseError: null, isParsing: false,
      xAxis: null, yAxes: [], hiddenColumns: new Set(), columnTypeOverrides: {},
      filters: [], filteredData: [], visibleColumns: [],
    })
  },
}))
