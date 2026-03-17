# CLAUDE.md — CSV Data Visualizer

> This file primes Claude Code with everything needed to work on this project.
> Read all linked docs before making changes.

---

## Project Summary

A **client-side CSV visualization app** built with React 18 + TypeScript + Vite.
Users drag-and-drop a CSV file, see interactive charts and a data table, apply filters, and export charts as PNG.
**No backend. No auth. No persistence beyond localStorage (theme only).**

---

## Stack

| Tool | Role |
|---|---|
| React 18 + TypeScript | UI framework |
| Vite | Build tool |
| Yarn | Package manager — always use `yarn`, never `npm` |
| Tailwind CSS v4 | Styling |
| shadcn/ui | UI component primitives (in `src/components/ui/`) |
| Zustand | Global state (`src/store/useAppStore.ts`) |
| Papa Parse | CSV parsing (Web Worker mode) |
| Recharts | Charts (Bar, Line, Pie, Scatter) |
| TanStack Table v8 | Data table |
| html2canvas | PNG export |

---

## Key Commands

```bash
yarn dev          # start dev server → localhost:5173
yarn build        # production build
yarn type-check   # tsc --noEmit
yarn lint         # ESLint
```

---

## Architecture Rules

1. **All state lives in Zustand** (`src/store/useAppStore.ts`). Do not use local component state for data that needs to be shared between chart/table/controls.
2. **rawData is immutable** after parse. Never mutate it. Always derive `filteredData` via selectors.
3. **CSV parsing runs in a Web Worker** (`src/workers/csv.worker.ts`). Never import Papa Parse directly in a React component.
4. **Charts use `<ResponsiveContainer>`** — never set fixed pixel widths on chart components.
5. **Dark mode** is controlled by `document.documentElement.classList` — add/remove `dark` class based on `store.theme`.
6. **Do not create new shadcn/ui components** — copy them from the shadcn registry into `src/components/ui/` if needed.

---

## File Map

```
src/
├── components/
│   ├── ui/                   # shadcn/ui primitives (don't modify structure)
│   ├── layout/               # AppShell, Sidebar, BottomSheet
│   ├── upload/               # DropZone
│   ├── chart/                # ChartContainer + 4 chart views
│   ├── table/                # DataTable
│   ├── controls/             # AxisSelector, ChartTypePicker, ColumnManager, FilterPanel
│   └── stats/                # SummaryStats
├── store/
│   └── useAppStore.ts        # Zustand store — single source of truth
├── workers/
│   └── csv.worker.ts         # Papa Parse Web Worker
├── lib/
│   ├── detectColumnTypes.ts  # Column type inference logic
│   ├── deriveChartData.ts    # Transform raw data → Recharts format
│   ├── exportChart.ts        # html2canvas PNG export
│   └── utils.ts              # cn(), formatters, etc.
└── types/
    └── index.ts              # ChartType, ColumnDef, FilterRule, etc.
```

---

## Types (canonical)

```typescript
// src/types/index.ts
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
```

---

## Zustand Store Shape

```typescript
// src/store/useAppStore.ts
interface AppState {
  rawData: Record<string, unknown>[]
  columns: ColumnDef[]
  fileName: string | null
  parseError: string | null
  isParsing: boolean

  activeChartType: ChartType
  xAxis: string | null
  yAxes: string[]
  hiddenColumns: Set<string>
  columnTypeOverrides: Record<string, ColumnType>
  filters: FilterRule[]
  activePalette: PaletteName

  theme: 'light' | 'dark'
  activeTab: 'chart' | 'table'

  // actions
  setRawData: (data, columns) => void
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
```

---

## Development Milestones (Phase 7 build order)

Build in this order — each slice is independently testable:

- **Slice 1 — Shell**: Vite + Tailwind + shadcn/ui setup, AppShell, theme toggle, empty state
- **Slice 2 — Upload**: DropZone, csv.worker.ts, store hydration, parse error handling
- **Slice 3 — Table**: DataTable with TanStack Table, column type badges, sorting
- **Slice 4 — Charts**: All 4 chart views, AxisSelector, ChartTypePicker, responsive container
- **Slice 5 — Controls**: FilterPanel, ColumnManager, PaletteSelector
- **Slice 6 — Polish**: SummaryStats, PNG export, mobile bottom sheet, a11y pass

---

## Coding Conventions

- All components: functional, arrow function syntax
- Props interfaces: `interface FooProps { ... }` — no inline types
- Tailwind: use `cn()` utility (from `src/lib/utils.ts`) for conditional classes
- No `any` — use `unknown` and narrow
- Prefer named exports over default exports (exception: page-level components)
- File naming: PascalCase for components, camelCase for lib/hooks

---

## Reference Docs

- [docs/01-framing.md](docs/01-framing.md) — Problem framing
- [docs/02-brainstorm.md](docs/02-brainstorm.md) — Library decisions + rationale
- [docs/03-qa-alignment.md](docs/03-qa-alignment.md) — Resolved assumptions
- [docs/04-architecture-spike.md](docs/04-architecture-spike.md) — Full architecture
- [docs/05-prd.md](docs/05-prd.md) — Product requirements + acceptance criteria
