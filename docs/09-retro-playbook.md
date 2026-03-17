# Phase 9 — Ship + Retrospective

> **Date:** 2026-03-17
> **Phase output:** Retro + playbook

---

## Ship Checklist

```bash
yarn build          # ✅ passes — dist/ ready
yarn dev            # start local dev server → localhost:5173
```

To deploy: copy `dist/` to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).

---

## Retrospective

### What went well

| # | Win |
|---|---|
| 1 | **Documentation-first worked** — Phases 1–5 resolved every ambiguous decision before touching code. Zero mid-build pivots. |
| 2 | **Web Worker for CSV** — Offloading Papa Parse to a worker prevented any main-thread blocking, even for large files. |
| 3 | **Zustand single-store pattern** — All derived state (filteredData, visibleColumns) computed inline in the store. Components stayed thin. |
| 4 | **Risk front-loading** — Identifying "large CSV freezes UI" in Phase 1 meant it was mitigated by design, not patched after the fact. |
| 5 | **Type-safe from day 0** — `src/types/index.ts` defined upfront; no type drift between layers. |

### What was harder than expected

| # | Challenge | Resolution |
|---|---|---|
| 1 | Recharts `PieLabelRenderProps` type strictness | Extracted `renderLabel` as a named function with explicit type; removed `Cell` (deprecated) in favor of `fill` on datum |
| 2 | Recharts peer dep `react-is` missing | Added `react-is` explicitly — recharts doesn't declare it in peerDeps |
| 3 | Vite scaffold not supporting `--yes` flag | Used piped `echo "y"` workaround |

### What to do differently next time

- Add `react-is` to the brainstorm dep list upfront when using Recharts
- Consider lazy-loading chart components (`React.lazy`) to cut initial bundle size below the 500kb Vite warning threshold
- Add Vitest unit tests for `detectColumnTypes.ts` and `deriveChartData.ts` as part of Slice 2/3

---

## Playbook (reusable patterns for future projects)

### Pattern 1: Phase-gated development
Run Phases 1–5 (discover + define) before writing any code. Output: framing doc, brainstorm, resolved Q&A, architecture spike, PRD. This surfaces ambiguity when it's cheap to resolve.

### Pattern 2: Zustand derived state pattern
```typescript
// Keep rawData immutable. Compute derived slices inside the store action:
setRawData(data, columns, fileName) {
  const derived = computeDerived(data, columns, hiddenColumns, overrides, filters)
  set({ rawData: data, ...derived })
}
// Components only read — they never mutate rawData.
```

### Pattern 3: Web Worker for heavy parsing
```typescript
// Always offload Papa Parse / large JSON processing to a worker.
// Pattern: dispatch file → worker → worker posts result → store hydration.
const worker = new Worker(new URL('@/workers/csv.worker.ts', import.meta.url), { type: 'module' })
worker.postMessage({ type: 'parse', file })
worker.onmessage = (e) => { worker.terminate(); store.setRawData(...) }
```

### Pattern 4: CSS variable theming
Define all colors as HSL CSS variables on `:root` + `.dark`. Use `hsl(var(--token))` everywhere. Toggle dark mode by adding/removing `dark` class on `<html>`. Persist to `localStorage`.

### Pattern 5: TanStack Virtual for large lists
Any table/list that could exceed ~200 rows should use `useVirtualizer`. Cost: ~3 extra lines. Benefit: renders 50k rows without frame drops.

---

## v2 Roadmap

| Feature | Priority |
|---|---|
| URL state (share chart config via query params) | High |
| Lazy-load chart components to reduce initial bundle | High |
| Vitest unit tests for lib/ | Medium |
| Canvas renderer for scatter >5k points | Medium |
| Multi-file join (inner/left join on shared column) | Low |
| Animated chart transitions | Low |
| CSV paste mode (textarea input) | Low |
