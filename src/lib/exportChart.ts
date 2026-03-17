import html2canvas from 'html2canvas'

export async function exportChartAsPNG(elementId: string, chartType: string): Promise<void> {
  const el = document.getElementById(elementId)
  if (!el) return
  const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: null })
  const link = document.createElement('a')
  link.download = `csv-viz-${chartType}-${Date.now()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
