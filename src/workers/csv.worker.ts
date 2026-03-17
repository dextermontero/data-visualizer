import Papa from 'papaparse'
import * as XLSX from 'xlsx'

export type WorkerMessage =
  | { type: 'parse'; file: File }

export type WorkerResult =
  | { type: 'done'; data: Record<string, unknown>[]; headers: string[] }
  | { type: 'error'; error: string }

function parseXLSX(file: File) {
  file.arrayBuffer().then((buffer) => {
    try {
      const wb = XLSX.read(buffer, { type: 'array', cellDates: true })
      const sheetName = wb.SheetNames[0]
      const ws = wb.Sheets[sheetName]
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
        defval: null,
        raw: false, // format dates as strings
      })
      if (raw.length === 0) {
        const result: WorkerResult = { type: 'error', error: 'The spreadsheet appears to be empty.' }
        self.postMessage(result)
        return
      }
      const headers = Object.keys(raw[0])
      const result: WorkerResult = { type: 'done', data: raw, headers }
      self.postMessage(result)
    } catch (err) {
      const result: WorkerResult = { type: 'error', error: `Failed to parse XLSX: ${String(err)}` }
      self.postMessage(result)
    }
  })
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  if (e.data.type !== 'parse') return

  const { file } = e.data
  const isXLSX = file.name.endsWith('.xlsx') || file.name.endsWith('.xls') ||
    file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel'

  if (isXLSX) {
    parseXLSX(file)
    return
  }

  Papa.parse<Record<string, unknown>>(file, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
    complete(results) {
      const headers = results.meta.fields ?? []
      const result: WorkerResult = { type: 'done', data: results.data, headers }
      self.postMessage(result)
    },
    error(err) {
      const result: WorkerResult = { type: 'error', error: err.message }
      self.postMessage(result)
    },
  })
}
