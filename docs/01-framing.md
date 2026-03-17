# Phase 1 — Problem Framing

> **Project:** CSV Data Visualizer
> **Date:** 2026-03-17
> **Phase output:** Framing doc

---

## Problem Statement

Data analysts, developers, and non-technical users frequently work with CSV files but have no quick, code-free way to understand what the data looks like. Opening a CSV in a spreadsheet tool requires software installation and manual chart creation. Writing a script to plot it requires coding knowledge. There is no instant, in-browser solution that:

- Auto-detects column types and suggests appropriate chart types
- Lets you switch between chart types interactively
- Runs entirely client-side (no upload to a server, no privacy risk)
- Works on mobile and desktop without friction

---

## Target Users

| User | Context | Core need |
|---|---|---|
| Data analyst | Has CSVs from exports (CRM, analytics, finance) | Quick exploratory view before deep analysis |
| Developer | Debugging data pipelines or API responses | Confirm shape/distribution of output data |
| Non-technical stakeholder | Receives reports as CSV from team | Understand the numbers without Excel |
| Student | Learning data analysis | Visualize datasets without setting up Python/R |

---

## Core Goals

1. **Zero-friction ingestion** — drag & drop or paste CSV, instant parse
2. **Auto-detection** — detect column types (numeric, date, categorical) and suggest sensible chart defaults
3. **Interactive charts** — bar, line, pie, scatter with axis selection and live filtering
4. **Export** — download chart as PNG, copy data summary
5. **Modern, responsive UI** — works on desktop and mobile, dark mode included

---

## Constraints

| Constraint | Detail |
|---|---|
| Client-side only | No backend, no file upload to server — all processing in the browser |
| Stack | React 18 + TypeScript, Yarn, Tailwind CSS |
| No auth | Single-user, no login, no persistence beyond session |
| Performance | Must handle CSVs up to ~50,000 rows without freezing the UI |
| Accessibility | WCAG AA minimum — keyboard navigable, screen-reader labels on charts |

---

## Out of Scope (v1)

- Multi-file joins or merges
- SQL-style querying
- Real-time / streaming data
- Collaborative sharing or saving dashboards
- Backend persistence

---

## Success Criteria

| # | Criterion | How to measure |
|---|---|---|
| 1 | CSV parses correctly | Parse 5 sample CSVs of varying shapes — zero errors |
| 2 | Auto-detection accuracy | Column types correctly inferred ≥ 90% of the time |
| 3 | Chart renders under 500ms | Measure render time for 10k-row CSV |
| 4 | Responsive layout | Passes on 375px (mobile), 768px (tablet), 1440px (desktop) |
| 5 | Dark mode works | All components themed correctly, no flash of unstyled content |
| 6 | PNG export works | Downloaded image matches visible chart at 2x resolution |

---

## Key Risks (front-loaded)

| Risk | Likelihood | Mitigation |
|---|---|---|
| Large CSV freezes UI | Medium | Web Worker for parsing; virtual rendering for table |
| Auto-detection gets types wrong | Medium | Let user override column type manually |
| Chart library API complexity | Low | Spike Recharts vs Visx in Phase 4 |
| Mobile layout breaks for wide tables | High | Horizontal scroll container + responsive chart sizing |

---

## Framing Summary

> Build a **client-side, drag-and-drop CSV visualizer** using React TypeScript that auto-detects data types, renders interactive charts (bar, line, pie, scatter), supports filtering and column selection, and exports charts as PNG — with a modern, responsive, dark-mode UI. No backend, no auth, no persistence.
