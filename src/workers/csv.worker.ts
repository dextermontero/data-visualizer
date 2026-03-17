import Papa from 'papaparse'

export type WorkerMessage =
  | { type: 'parse'; file: File }

export type WorkerResult =
  | { type: 'done'; data: Record<string, unknown>[]; headers: string[] }
  | { type: 'error'; error: string }

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  if (e.data.type !== 'parse') return
  Papa.parse<Record<string, unknown>>(e.data.file, {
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
