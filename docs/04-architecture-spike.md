# Phase 4 — Architecture Spike

> **Date:** 2026-03-17
> **Phase output:** Spike writeup

---

## Folder Structure

```
csv-visualizer/
├── public/
│   └── sample-data/          # Sample CSVs for demo
├── src/
│   ├── components/
│   │   ├── ui/               # shadcn/ui copied components
│   │   ├── layout/
│   │   │   ├── AppShell.tsx  # Root layout (sidebar + main)
│   │   │   ├── Sidebar.tsx   # Desktop controls panel
│   │   │   └── BottomSheet.tsx # Mobile controls
│   │   ├── upload/
│   │   │   └── DropZone.tsx  # Drag & drop + file picker
│   │   ├── chart/
│   │   │   ├── ChartContainer.tsx   # Responsive wrapper + export button
│   │   │   ├── BarChartView.tsx
│   │   │   ├── LineChartView.tsx
│   │   │   ├── PieChartView.tsx
│   │   │   └── ScatterChartView.tsx
│   │   ├── table/
│   │   │   └── DataTable.tsx  # TanStack Table + virtualization
│   │   ├── controls/
│   │   │   ├── AxisSelector.tsx
│   │   │   ├── ChartTypePicker.tsx
│   │   │   ├── ColumnManager.tsx    # Show/hide + type override
│   │   │   ├── FilterPanel.tsx
│   │   │   └── PaletteSelector.tsx
│   │   └── stats/
│   │       └── SummaryStats.tsx    # Min, max, mean, null count
│   ├── store/
│   │   └── useAppStore.ts    # Zustand store (single file)
│   ├── workers/
│   │   └── csv.worker.ts     # Papa Parse in Web Worker
│   ├── lib/
│   │   ├── detectColumnTypes.ts
│   │   ├── deriveChartData.ts   # Transform store data → Recharts format
│   │   ├── exportChart.ts       # html2canvas wrapper
│   │   └── utils.ts
│   ├── types/
│   │   └── index.ts          # Shared TypeScript types
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## Data Flow

```
User drops CSV file
       │
       ▼
  DropZone.tsx
  validates size → dispatches to csv.worker.ts
       │
       ▼
  csv.worker.ts (Web Worker)
  Papa Parse → streams rows → posts result back
       │
       ▼
  useAppStore.ts
  sets: rawData (rows[]), columns (ColumnDef[])
  runs: detectColumnTypes() on each column
       │
       ├──▶ DataTable.tsx reads filteredData from store
       │
       └──▶ ChartContainer.tsx
            reads: activeChartType, xAxis, yAxis[], filters, palette
            calls: deriveChartData() → Recharts-shaped array
            renders: <BarChartView /> | <LineChartView /> | etc.
```

---

## Zustand Store Shape

```typescript
interface AppState {
  // Raw data (immutable after parse)
  rawData: Record<string, unknown>[]
  columns: ColumnDef[]
  fileName: string | null
  parseError: string | null
  isParsing: boolean

  // Chart config (mutable by user)
  activeChartType: ChartType          // 'bar' | 'line' | 'pie' | 'scatter'
  xAxis: string | null                // column key
  yAxes: string[]                     // up to 5 column keys
  hiddenColumns: Set<string>
  columnTypeOverrides: Record<string, ColumnType>
  filters: FilterRule[]
  activePalette: PaletteName

  // UI state
  theme: 'light' | 'dark'
  activeTab: 'chart' | 'table'

  // Derived (computed)
  filteredData: Record<string, unknown>[]  // rawData with filters applied
  visibleColumns: ColumnDef[]
}
```

---

## Key Type Definitions

```typescript
type ChartType = 'bar' | 'line' | 'pie' | 'scatter'
type ColumnType = 'numeric' | 'date' | 'categorical'
type PaletteName = 'default' | 'pastel' | 'bold'

interface ColumnDef {
  key: string
  label: string
  detectedType: ColumnType
  effectiveType: ColumnType   // overridden or detected
  nullCount: number
  sampleValues: unknown[]
}

interface FilterRule {
  column: string
  operator: 'equals' | 'contains' | 'gt' | 'lt' | 'between'
  value: unknown
}
```

---

## Component Interaction Map

```
App.tsx
 └── AppShell
      ├── Sidebar (desktop) / BottomSheet (mobile)
      │    ├── ChartTypePicker    → store.activeChartType
      │    ├── AxisSelector       → store.xAxis, store.yAxes
      │    ├── ColumnManager      → store.hiddenColumns, store.columnTypeOverrides
      │    ├── FilterPanel        → store.filters
      │    └── PaletteSelector    → store.activePalette
      │
      └── Main area
           ├── DropZone           (shown when no data loaded)
           ├── Tabs (Chart | Table)
           │    ├── ChartContainer
           │    │    ├── SummaryStats
           │    │    └── [BarChartView | LineChartView | PieChartView | ScatterChartView]
           │    └── DataTable
           └── ThemeToggle        → store.theme
```

---

## Critical Implementation Notes

### 1. Web Worker for parsing
```typescript
// src/workers/csv.worker.ts
import Papa from 'papaparse'
self.onmessage = (e: MessageEvent<File>) => {
  Papa.parse(e.data, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
    complete: (results) => self.postMessage({ type: 'done', results }),
    error: (err) => self.postMessage({ type: 'error', error: err.message }),
  })
}
```

### 2. Responsive chart sizing
```tsx
// ChartContainer uses Recharts' ResponsiveContainer
<ResponsiveContainer width="100%" height={isMobile ? 300 : 450}>
  {renderChart()}
</ResponsiveContainer>
```

### 3. Dark mode with Tailwind v4
```typescript
// tailwind.config.ts
export default {
  darkMode: 'class',   // toggled via store.theme → document.documentElement.classList
}
```

### 4. PNG export
```typescript
// lib/exportChart.ts
import html2canvas from 'html2canvas'
export async function exportChartAsPNG(elementId: string) {
  const el = document.getElementById(elementId)!
  const canvas = await html2canvas(el, { scale: 2, useCORS: true })
  const link = document.createElement('a')
  link.download = `chart-${Date.now()}.png`
  link.href = canvas.toDataURL()
  link.click()
}
```

---

## Build & Dev Commands

```bash
yarn install          # install deps
yarn dev              # Vite dev server → localhost:5173
yarn build            # production build → dist/
yarn preview          # preview prod build
yarn lint             # ESLint
yarn type-check       # tsc --noEmit
```

---

## Spike Verdict

Architecture is **low-risk**. All chosen libraries have:
- Active maintenance (last release < 6 months ago)
- Strong TypeScript support
- No conflicting peer dependencies

No PoC code needed — proceed to PRD.
