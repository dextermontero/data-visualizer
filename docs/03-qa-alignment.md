# Phase 3 — Q&A + Alignment

> **Date:** 2026-03-17
> **Phase output:** Resolved assumptions

---

## Assumptions Resolved

### A1 — Build tool: Vite (not CRA)
**Assumption:** Use Vite instead of Create React App.
**Resolved:** YES — CRA is deprecated. Vite is faster, modern, and the community standard for React TS in 2026.

### A2 — No backend, ever (v1)
**Assumption:** The app is 100% client-side. No Express server, no API routes.
**Resolved:** YES — all CSV parsing, type detection, and charting happens in the browser. Papa Parse's Web Worker runs in the browser thread pool.

### A3 — Persistence strategy
**Assumption:** No session persistence — if the user refreshes, data is cleared.
**Resolved:** YES for v1. The app is a tool, not a platform. State lives in memory only.

### A4 — shadcn/ui components to use
**Assumption:** Use shadcn/ui for: Button, Select, Slider, Toggle, Tabs, Dialog, Tooltip, Badge.
**Resolved:** YES — these are the primitives needed. Copy-paste components into `src/components/ui/`.

### A5 — Chart color palette
**Assumption:** Use a pre-defined accessible 8-color palette for all chart series.
**Resolved:** YES — use Recharts' default palette as base, override with a custom accessible palette. User can toggle between "Default", "Pastel", "Bold" palettes.

### A6 — Column type detection rules
**Assumption:** Detection logic at parse time:
- If >80% of values parse as `Number` → **numeric**
- If >80% of values parse as valid `Date` → **date**
- Otherwise → **categorical**
- Empty / null values are excluded from the percentage count
**Resolved:** YES — user can override any column's detected type via a dropdown.

### A7 — Chart type availability per data shape
**Assumption:**
| X axis type | Y axis type | Allowed charts |
|---|---|---|
| categorical | numeric | bar, pie |
| date | numeric | line, bar |
| numeric | numeric | scatter, line |
| categorical | categorical | bar (count) |
**Resolved:** YES — UI disables chart type buttons that don't make sense for the selected axes.

### A8 — Mobile layout
**Assumption:** On mobile (<768px):
- Chart renders full width, height 300px
- Table collapses to horizontal scroll
- Sidebar controls move to a bottom sheet
**Resolved:** YES — sidebar → bottom sheet pattern on mobile.

### A9 — Max file size
**Assumption:** Warn (not block) at 10MB. Hard limit at 50MB — show error.
**Resolved:** YES — 10MB yellow warning banner, 50MB rejection with helpful message.

### A10 — Accessibility minimum
**Assumption:** WCAG AA: focus rings, aria-labels on chart containers, keyboard-navigable controls.
**Resolved:** YES — Recharts provides `role="img"` + `aria-label`. shadcn/ui components are Radix-based (accessible by default).

---

## Open Questions → Answered

**Q: Should the user be able to visualize multiple columns at once (multi-series)?**
A: YES for bar and line charts — allow Y axis to be multi-select (up to 5 series). Pie and scatter remain single-series.

**Q: Should filters apply before or after chart rendering?**
A: Filters apply to the data slice passed to the chart — always pre-render. The raw parsed data is immutable in the store.

**Q: Do we need a table view alongside the chart?**
A: YES — tab layout: "Chart" tab + "Table" tab. Both views share the same filtered data slice.

**Q: What happens with CSVs that have no header row?**
A: Auto-generate column names: `Column 1`, `Column 2`, etc. User can rename them inline.

---

## Alignment Summary

| Decision | Choice |
|---|---|
| Build tool | Vite |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts (primary) |
| State | Zustand |
| CSV parsing | Papa Parse (Web Worker) |
| Table | TanStack Table v8 |
| Export | html2canvas |
| Persistence | None (memory only) |
| Mobile UX | Bottom sheet for controls |
| Multi-series | Yes, bar + line (up to 5) |
| Column type override | Yes, manual dropdown |
| Max file size | Warn at 10MB, block at 50MB |
