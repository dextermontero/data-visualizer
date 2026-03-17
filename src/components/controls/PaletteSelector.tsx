import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'
import { PALETTES } from '@/components/chart/palettes'
import type { PaletteName } from '@/types'

const PALETTE_NAMES: PaletteName[] = ['default', 'pastel', 'bold']

export function PaletteSelector() {
  const { activePalette, setPalette } = useAppStore()

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
        Color palette
      </p>
      <div className="flex flex-col gap-1.5">
        {PALETTE_NAMES.map((name) => (
          <button
            key={name}
            onClick={() => setPalette(name)}
            className={cn(
              'flex items-center gap-3 px-2 py-1.5 rounded-lg transition-all text-sm',
              activePalette === name
                ? 'bg-[hsl(var(--accent))] font-medium'
                : 'hover:bg-[hsl(var(--accent)/0.5)]',
            )}
          >
            <div className="flex gap-1">
              {PALETTES[name].slice(0, 5).map((color) => (
                <div key={color} className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </div>
            <span className="capitalize">{name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
