# Phase 2 — Brainstorm + Research

> **Date:** 2026-03-17
> **Phase output:** Options + rationale

---

## 1. CSV Parsing Library

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **Papa Parse** | Battle-tested, streaming support, Web Worker built-in, TypeScript types, handles edge cases (quoted commas, BOM) | Large-ish bundle (~50kb) | **PICK** |
| csv-parse (Node) | Great for Node pipelines | Not browser-native | Skip |
| Manual regex | Zero deps | Will break on edge cases | Skip |

**Rationale:** Papa Parse is the de facto standard for browser CSV parsing. Its streaming + Worker mode solves the large-file risk identified in Phase 1.

---

## 2. Charting Library

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **Recharts** | React-first, composable, great docs, responsive containers, TypeScript support, active community | SVG-based (can be slow >10k points) | **PICK** |
| Visx (Airbnb) | Low-level, highly customizable, D3 primitives | Steep learning curve, more boilerplate | Overkill for v1 |
| Chart.js + react-chartjs-2 | Canvas-based (fast), popular | Less React-idiomatic, imperative API | Fallback if perf issues |
| Nivo | Beautiful defaults, responsive | Heavy bundle, complex API | Skip |

**Rationale:** Recharts aligns with React's declarative model. For scatter plots with >5k points, consider switching the scatter component to Canvas via Chart.js as a targeted optimization — but default to Recharts for all chart types.

---

## 3. Styling Approach

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **Tailwind CSS v4** | Utility-first, fast iteration, dark mode via `dark:` prefix, responsive prefixes built-in | Verbose class names | **PICK** |
| CSS Modules | Scoped styles, no extra dep | More boilerplate, no design system | Skip |
| Styled Components | CSS-in-JS, dynamic theming | Runtime cost, complex dark mode | Skip |
| shadcn/ui + Tailwind | Pre-built accessible components, Radix primitives, copy-paste | Need to set up carefully | **USE for UI components** |

**Rationale:** Tailwind + shadcn/ui gives the fastest path to a modern, accessible, responsive UI without writing component primitives from scratch.

---

## 4. State Management

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **Zustand** | Minimal boilerplate, no Provider wrapping, TypeScript-friendly, DevTools | Less familiar than Redux | **PICK** |
| React Context + useReducer | Zero deps | Verbose for complex state, re-render issues | Skip |
| Redux Toolkit | Powerful, DevTools | Overkill for this app size | Skip |
| Jotai | Atomic model, minimal | Less ecosystem | Fallback |

**Rationale:** The app state (parsed data, active chart type, column selections, filters, theme) is moderate complexity — Zustand handles this cleanly with minimal boilerplate.

---

## 5. Export (PNG)

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **html2canvas** | Works on any DOM element | Fidelity issues with SVG occasionally | **PICK** |
| dom-to-image | Similar, slightly better SVG | Less maintained | Fallback |
| Native browser print | Simple | Difficult to control output | Skip |

**Rationale:** html2canvas is reliable for Recharts SVG output and widely used for this exact use case.

---

## 6. Table Virtualization (large CSVs)

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| **TanStack Table v8** | Headless, TypeScript-first, virtualization via TanStack Virtual | Setup complexity | **PICK** |
| react-virtualized | Old but battle-tested | Dated API, less TS support | Skip |
| Plain table | Simple | Freezes on large data | Skip |

---

## 7. File Handling UX

| Option | Verdict |
|---|---|
| Drag & drop zone | **YES** — primary input method |
| File picker button | **YES** — accessibility fallback |
| Paste CSV text | **YES** — power user path |
| URL import | NO — out of scope (CORS issues) |

---

## Final Stack Decision

```
React 18 + TypeScript
Yarn (package manager)
Vite (build tool — fastest DX for React TS)
Tailwind CSS v4
shadcn/ui (component primitives)
Zustand (state)
Papa Parse (CSV parsing, Web Worker mode)
Recharts (charts)
TanStack Table v8 (data table)
html2canvas (PNG export)
```

---

## Feature Map (scope confirmed)

### Must Have (v1)
- [ ] Drag & drop + file picker CSV upload
- [ ] CSV preview table (virtualized)
- [ ] Auto column type detection (numeric, date, categorical)
- [ ] Chart types: bar, line, pie, scatter
- [ ] X/Y axis selector
- [ ] Column filter (include/exclude columns)
- [ ] Dark / light mode toggle
- [ ] PNG export

### Should Have (v1)
- [ ] Row filter (value range, contains text)
- [ ] Responsive layout (mobile-first)
- [ ] Summary stats panel (min, max, mean, nulls count)
- [ ] Color palette selector

### Nice to Have (v2)
- [ ] Multiple chart layers on one view
- [ ] CSV paste mode
- [ ] Animated chart transitions
- [ ] Share via URL (state in query params)
