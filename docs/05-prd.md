# Phase 5 — Product Requirements Document (PRD)

> **Project:** CSV Data Visualizer
> **Date:** 2026-03-17
> **Version:** 1.0
> **Status:** Approved → proceed to build

---

## Overview

A client-side, single-page application that lets users drag-and-drop a CSV file, instantly visualize its data as interactive charts, filter and explore the data, and export charts as PNG images. Zero backend, zero login, zero installation.

---

## User Stories

### Epic 1 — File Ingestion

| ID | Story | Priority |
|---|---|---|
| U1.1 | As a user, I can drag & drop a CSV file onto the page so it parses immediately | P0 |
| U1.2 | As a user, I can click a button to open a file picker and select a CSV | P0 |
| U1.3 | As a user, I see a loading indicator while large files are being parsed | P0 |
| U1.4 | As a user, I see a clear error message if my file is malformed or too large | P0 |
| U1.5 | As a user, I can load a new file at any time, replacing the current data | P1 |
| U1.6 | As a user, I can try a sample dataset from the landing page with one click | P1 |

### Epic 2 — Data Exploration

| ID | Story | Priority |
|---|---|---|
| U2.1 | As a user, I can see a preview table of my CSV with column headers | P0 |
| U2.2 | As a user, I can see auto-detected column types (numeric / date / categorical) | P0 |
| U2.3 | As a user, I can override a column's detected type via a dropdown | P1 |
| U2.4 | As a user, I can show/hide specific columns from the chart | P1 |
| U2.5 | As a user, I can see summary statistics (min, max, mean, null %) per column | P1 |
| U2.6 | As a user, I can filter rows by value range, text match, or date range | P1 |

### Epic 3 — Chart Visualization

| ID | Story | Priority |
|---|---|---|
| U3.1 | As a user, I can select a chart type: bar, line, pie, scatter | P0 |
| U3.2 | As a user, I can select which column maps to the X axis | P0 |
| U3.3 | As a user, I can select one or more columns as Y axis (up to 5, bar & line) | P0 |
| U3.4 | As a user, chart type options that don't fit my data are visually disabled | P1 |
| U3.5 | As a user, I can hover chart elements to see exact values in a tooltip | P0 |
| U3.6 | As a user, the chart is responsive and readable on mobile | P0 |
| U3.7 | As a user, I can choose between color palettes (Default, Pastel, Bold) | P2 |

### Epic 4 — Export

| ID | Story | Priority |
|---|---|---|
| U4.1 | As a user, I can export the current chart as a PNG file | P0 |
| U4.2 | As a user, the exported PNG matches the visible chart at 2x resolution | P1 |

### Epic 5 — UI / UX

| ID | Story | Priority |
|---|---|---|
| U5.1 | As a user, I can toggle between light and dark mode | P0 |
| U5.2 | As a user, the layout is fully responsive (375px → 1440px+) | P0 |
| U5.3 | As a user, I can switch between "Chart" and "Table" views via tabs | P1 |
| U5.4 | As a user, I can use the app with a keyboard only (focus, tab order) | P1 |

---

## Functional Requirements

### FR-01: CSV Parsing
- Parse CSVs with or without header rows
- Handle quoted fields containing commas and newlines
- Support UTF-8 encoding with BOM
- Process files up to 50MB; warn at 10MB; reject above 50MB
- Parse in a Web Worker to avoid blocking the main thread

### FR-02: Column Type Detection
- At parse time, classify each column as `numeric`, `date`, or `categorical`
- Rule: >80% parseable as Number → numeric; >80% parseable as Date → date; else categorical
- Expose type override UI per column
- Store override in `columnTypeOverrides` map in Zustand

### FR-03: Charts
- Implement four chart types using Recharts: Bar, Line, Pie, Scatter
- All charts use `<ResponsiveContainer width="100%" height={adaptive}>`
- Multi-series: Bar and Line support up to 5 Y-axis columns
- Tooltips show column label + formatted value on hover
- Charts update reactively when axis selections or filters change

### FR-04: Filtering
- Numeric columns: filter by min/max range (slider + input)
- Date columns: filter by date range (date picker)
- Categorical columns: filter by multi-select checklist
- All filters stack (AND logic)
- Filters apply to data before chart rendering and table display

### FR-05: Data Table
- Render filtered data in a virtualized table (TanStack Table + TanStack Virtual)
- Support column sorting (click header)
- Sticky header row
- Horizontal scroll on overflow

### FR-06: Export
- Capture chart DOM node with html2canvas at scale: 2
- Filename format: `csv-viz-{chartType}-{timestamp}.png`
- Button lives inside ChartContainer, top-right corner

### FR-07: Theme
- Dark mode via Tailwind `dark:` class on `<html>`
- Persist preference to `localStorage`
- Default: follow system preference (`prefers-color-scheme`)

---

## Non-Functional Requirements

| NFR | Requirement |
|---|---|
| Performance | Chart renders in <500ms for 10k rows |
| Bundle size | Initial JS bundle <500kb gzipped |
| Accessibility | WCAG 2.1 AA — all interactive elements keyboard navigable |
| Browser support | Chrome 110+, Firefox 115+, Safari 16+, Edge 110+ |
| Mobile | Fully functional at 375px width |
| Privacy | Zero network requests after initial page load; no telemetry |

---

## Screens & States

### State 1: Empty (no file loaded)
- Full-page drop zone with instructions
- "Load sample data" button
- Theme toggle in top-right

### State 2: Parsing
- Drop zone replaced by progress spinner + filename
- Parsing progress % if available from Papa Parse stream

### State 3: Loaded — Chart view
- AppShell: sidebar (desktop) or FAB → bottom sheet (mobile)
- Sidebar: ChartTypePicker, AxisSelector, FilterPanel, ColumnManager, PaletteSelector
- Main: SummaryStats row + ChartContainer (with export button)

### State 4: Loaded — Table view
- Same shell + sidebar
- Main: DataTable (virtualized, sortable)

### State 5: Error
- Error banner with message + "Try another file" button

---

## Acceptance Criteria

| ID | Criterion | Pass condition |
|---|---|---|
| AC-01 | File ingestion | 5 diverse CSVs parse without error |
| AC-02 | Type detection | ≥90% column types correctly auto-detected |
| AC-03 | All 4 chart types render | No errors in console, chart visible |
| AC-04 | Multi-series bar/line | Up to 5 Y columns render as distinct series with legend |
| AC-05 | Filters work | Filtering reduces visible rows and chart updates |
| AC-06 | PNG export | Downloaded file is valid PNG, matches chart |
| AC-07 | Mobile layout | No horizontal overflow on 375px viewport |
| AC-08 | Dark mode | All components correctly styled in dark mode |
| AC-09 | Large file warning | 10MB+ shows yellow banner; 50MB+ shows rejection error |
| AC-10 | Keyboard nav | Tab through all controls without mouse |

---

## Milestones

| Milestone | Scope | Phase 7 slice |
|---|---|---|
| M1 — Shell | Vite setup, Tailwind, Zustand, theme toggle | Slice 1 |
| M2 — Upload | DropZone, Web Worker parse, store hydration | Slice 2 |
| M3 — Table | DataTable with TanStack, column type badges | Slice 3 |
| M4 — Charts | All 4 chart types, axis selectors | Slice 4 |
| M5 — Controls | Filters, column manager, palette selector | Slice 5 |
| M6 — Export + Polish | PNG export, summary stats, responsive, a11y | Slice 6 |
