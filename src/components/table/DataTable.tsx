import { useMemo, useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef as TanColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ColumnType } from '@/types'

const TYPE_COLOR: Record<ColumnType, string> = {
  numeric: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  date: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  categorical: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
}

export function DataTable() {
  const { filteredData, visibleColumns } = useAppStore()
  const [sorting, setSorting] = useState<SortingState>([])
  const parentRef = useRef<HTMLDivElement>(null)

  const columns = useMemo<TanColumnDef<Record<string, unknown>>[]>(
    () =>
      visibleColumns.map((col) => ({
        id: col.key,
        accessorKey: col.key,
        header: () => (
          <div className="flex items-center gap-1.5">
            <span>{col.label}</span>
            <span className={cn('text-[10px] px-1 py-0.5 rounded font-medium', TYPE_COLOR[col.effectiveType])}>
              {col.effectiveType.slice(0, 3)}
            </span>
          </div>
        ),
        cell: ({ getValue }) => {
          const v = getValue()
          return <span className="text-sm">{v === null || v === undefined ? '—' : String(v)}</span>
        },
      })),
    [visibleColumns],
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const { rows } = table.getRowModel()

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 20,
  })

  const virtualItems = virtualizer.getVirtualItems()
  const totalSize = virtualizer.getTotalSize()

  if (filteredData.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-[hsl(var(--muted-foreground))] text-sm">
        No data matches the current filters.
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2 text-xs text-[hsl(var(--muted-foreground))] border-b border-[hsl(var(--border))]">
        {filteredData.length.toLocaleString()} rows × {visibleColumns.length} columns
      </div>
      <div ref={parentRef} className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse" style={{ minWidth: visibleColumns.length * 140 }}>
          <thead className="sticky top-0 z-10 bg-[hsl(var(--background))] border-b border-[hsl(var(--border))]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-2 text-xs font-medium text-[hsl(var(--muted-foreground))] whitespace-nowrap cursor-pointer select-none hover:text-[hsl(var(--foreground))]"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc' ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : header.column.getIsSorted() === 'desc' ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : (
                        <ChevronsUpDown className="w-3 h-3 opacity-30" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {/* Spacer top */}
            {virtualItems.length > 0 && virtualItems[0].start > 0 && (
              <tr><td style={{ height: virtualItems[0].start }} /></tr>
            )}
            {virtualItems.map((vRow) => {
              const row = rows[vRow.index]
              return (
                <tr
                  key={row.id}
                  className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--accent)/0.5)] transition-colors"
                  style={{ height: vRow.size }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2 whitespace-nowrap max-w-[240px] truncate">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              )
            })}
            {/* Spacer bottom */}
            {virtualItems.length > 0 && (
              <tr>
                <td style={{ height: totalSize - (virtualItems.at(-1)?.end ?? 0) }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
