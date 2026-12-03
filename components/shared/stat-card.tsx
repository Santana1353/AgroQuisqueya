import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  tone?: 'default' | 'primary' | 'highlight'
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border p-4',
        tone === 'primary' && 'border-primary bg-primary text-primary-foreground',
        tone === 'highlight' && 'border-highlight/40 bg-highlight/15',
        tone === 'default' && 'bg-card',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('text-sm', tone === 'primary' ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
          {label}
        </span>
        <Icon className="size-4 opacity-70" aria-hidden="true" />
      </div>
      <div>
        <p className="font-serif text-2xl font-semibold tracking-tight">{value}</p>
        {hint && (
          <p className={cn('mt-1 text-xs', tone === 'primary' ? 'text-primary-foreground/75' : 'text-muted-foreground')}>
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}
