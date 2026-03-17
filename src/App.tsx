import { useEffect } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { DropZone } from '@/components/upload/DropZone'
import { ChartContainer } from '@/components/chart/ChartContainer'
import { DataTable } from '@/components/table/DataTable'
import { SummaryStats } from '@/components/stats/SummaryStats'
import { Sidebar } from '@/components/layout/Sidebar'
import { useAppStore } from '@/store/useAppStore'
import { Sun, Moon, BarChart2, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

function ThemeToggle() {
  const { theme, setTheme } = useAppStore()
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-lg hover:bg-[hsl(var(--accent))] transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}

function Header() {
  const hasData = useAppStore((s) => s.rawData.length > 0)
  const { activeTab, setActiveTab } = useAppStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <header className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))] sticky top-0 z-20">
        <div className="flex items-center gap-2">
          {hasData && (
            <button
              className="lg:hidden p-1.5 rounded-md hover:bg-[hsl(var(--accent))] transition-colors"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
          <BarChart2 className="w-5 h-5 text-[hsl(var(--primary))]" />
          <span className="font-bold text-base">CSV Visualizer</span>
        </div>

        <div className="flex items-center gap-2">
          {hasData && (
            <div className="flex rounded-lg overflow-hidden border border-[hsl(var(--border))]">
              {(['chart', 'table'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-3 py-1.5 text-sm font-medium capitalize transition-colors',
                    activeTab === tab
                      ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                      : 'hover:bg-[hsl(var(--accent))]',
                  )}
                  aria-pressed={activeTab === tab}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {hasData && mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 bg-[hsl(var(--background))] border-r border-[hsl(var(--border))] overflow-y-auto z-40">
            <Sidebar />
          </div>
        </div>
      )}
    </>
  )
}

export default function App() {
  const { rawData, activeTab, theme } = useAppStore()
  const hasData = rawData.length > 0

  // Keep DOM in sync with persisted theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <Header />
      <AppShell>
        {!hasData ? (
          <DropZone />
        ) : (
          <div className="flex flex-col h-[calc(100vh-57px)]">
            {activeTab === 'chart' ? (
              <>
                <SummaryStats />
                <div className="flex-1 min-h-0">
                  <ChartContainer />
                </div>
              </>
            ) : (
              <div className="flex-1 min-h-0">
                <DataTable />
              </div>
            )}
          </div>
        )}
      </AppShell>
    </div>
  )
}
