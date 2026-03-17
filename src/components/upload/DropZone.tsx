import { useCallback, useRef, useState } from 'react'
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { buildColumnDefs } from '@/lib/detectColumnTypes'
import { cn } from '@/lib/utils'
import type { WorkerResult } from '@/workers/csv.worker'

const MAX_SIZE_BYTES = 50 * 1024 * 1024
const WARN_SIZE_BYTES = 10 * 1024 * 1024

const SAMPLE_CSV_URL = '/sample-data/sample.csv'

const ACCEPTED_TYPES = '.csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'

function isAcceptedFile(file: File): boolean {
  return (
    file.name.endsWith('.csv') ||
    file.name.endsWith('.xlsx') ||
    file.name.endsWith('.xls') ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel'
  )
}

export function DropZone() {
  const { setRawData, setParseError, setIsParsing, isParsing, parseError } = useAppStore()
  const [isDragging, setIsDragging] = useState(false)
  const [sizeWarning, setSizeWarning] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const parseFile = useCallback((file: File) => {
    if (file.size > MAX_SIZE_BYTES) {
      setParseError(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed is 50 MB.`)
      return
    }
    setSizeWarning(file.size > WARN_SIZE_BYTES)
    setIsParsing(true)

    const worker = new Worker(new URL('@/workers/csv.worker.ts', import.meta.url), { type: 'module' })
    worker.postMessage({ type: 'parse', file })
    worker.onmessage = (e: MessageEvent<WorkerResult>) => {
      worker.terminate()
      if (e.data.type === 'error') {
        setParseError(e.data.error)
        return
      }
      const { data, headers } = e.data
      const columns = buildColumnDefs(data, headers)
      setRawData(data, columns, file.name)
    }
    worker.onerror = () => {
      worker.terminate()
      setParseError('Failed to parse file. Please check the file format.')
    }
  }, [setRawData, setParseError, setIsParsing])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (!file) return
    if (!isAcceptedFile(file)) {
      setParseError('Unsupported file type. Please upload a .csv, .xlsx, or .xls file.')
      return
    }
    parseFile(file)
  }, [parseFile, setParseError])

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) parseFile(file)
  }

  const loadSample = async () => {
    setIsParsing(true)
    const res = await fetch(SAMPLE_CSV_URL)
    const text = await res.text()
    const blob = new Blob([text], { type: 'text/csv' })
    const file = new File([blob], 'sample.csv', { type: 'text/csv' })
    parseFile(file)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 gap-6">
      {sizeWarning && !isParsing && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Large file detected — parsing may take a moment.
        </div>
      )}

      {parseError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-sm max-w-md">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {parseError}
        </div>
      )}

      <div
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        aria-label="Upload CSV or XLSX file"
        className={cn(
          'relative flex flex-col items-center justify-center gap-4 w-full max-w-lg',
          'rounded-2xl border-2 border-dashed p-12 cursor-pointer transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]',
          isDragging
            ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.05)]'
            : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary)/0.5)] hover:bg-[hsl(var(--accent)/0.5)]',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="sr-only"
          onChange={onFileChange}
          aria-hidden="true"
        />

        {isParsing ? (
          <>
            <Loader2 className="w-12 h-12 text-[hsl(var(--primary))] animate-spin" />
            <p className="text-sm text-[hsl(var(--muted-foreground))]">Parsing file…</p>
          </>
        ) : (
          <>
            <div className="p-4 rounded-full bg-[hsl(var(--primary)/0.1)]">
              <Upload className="w-8 h-8 text-[hsl(var(--primary))]" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-base">Drop your file here</p>
              <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                CSV, XLSX, or XLS — up to 50 MB
              </p>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 text-sm text-[hsl(var(--muted-foreground))]">
        <div className="h-px w-16 bg-[hsl(var(--border))]" />
        or
        <div className="h-px w-16 bg-[hsl(var(--border))]" />
      </div>

      <button
        onClick={loadSample}
        disabled={isParsing}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          'bg-[hsl(var(--secondary))] hover:bg-[hsl(var(--accent))] text-[hsl(var(--secondary-foreground))]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        )}
      >
        <FileText className="w-4 h-4" />
        Load sample data
      </button>
    </div>
  )
}
