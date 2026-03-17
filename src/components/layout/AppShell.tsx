import { useAppStore } from '@/store/useAppStore'
import { Sidebar } from './Sidebar'
import { cn } from '@/lib/utils'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const hasData = useAppStore((s) => s.rawData.length > 0)

  return (
    <div className={cn('min-h-screen bg-[hsl(var(--background))] text-[hsl(var(--foreground))]')}>
      <div className="flex h-screen overflow-hidden">
        {hasData && (
          <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 flex-col border-r border-[hsl(var(--border))] overflow-y-auto">
            <Sidebar />
          </aside>
        )}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
