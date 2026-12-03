'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export function QuantityStepper({
  value,
  onChange,
  max,
  min = 1,
  label,
  size = 'default',
}: {
  value: number
  onChange: (value: number) => void
  max: number
  min?: number
  label: string
  size?: 'default' | 'sm'
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? Math.floor(n) : min))
  const btn = cn(
    'flex items-center justify-center text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
    size === 'sm' ? 'size-8' : 'size-10',
  )

  return (
    <div className="inline-flex items-center rounded-lg border bg-card" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="Disminuir cantidad">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        aria-label={label}
        className={cn(
          'w-14 border-x bg-transparent text-center text-sm font-medium tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
          size === 'sm' ? 'h-8' : 'h-10',
        )}
      />
      <button type="button" className={btn} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Aumentar cantidad">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
