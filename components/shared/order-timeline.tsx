import { Check } from 'lucide-react'
import { getStatusFlow, statusLabels, type Order } from '@/lib/data'
import { cn } from '@/lib/utils'

export function OrderTimeline({ order }: { order: Pick<Order, 'fulfillment' | 'status'> }) {
  if (order.status === 'cancelado') {
    return <p className="text-sm text-destructive">Este pedido fue cancelado y el pago fue reembolsado.</p>
  }
  const flow = getStatusFlow(order.fulfillment)
  const current = flow.indexOf(order.status)

  return (
    <ol className="flex items-start" aria-label="Progreso del pedido">
      {flow.map((step, i) => {
        const done = i <= current
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center gap-1.5 text-center" aria-current={i === current ? 'step' : undefined}>
            {i > 0 && (
              <span aria-hidden="true" className={cn('absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2', i <= current ? 'bg-primary' : 'bg-border')} />
            )}
            <span
              className={cn(
                'relative z-10 flex size-6 items-center justify-center rounded-full border-2 bg-card',
                done ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
              )}
            >
              {done && <Check className="size-3.5" aria-hidden="true" />}
            </span>
            <span className={cn('text-[11px] leading-tight', i === current ? 'font-semibold' : 'text-muted-foreground')}>{statusLabels[step]}</span>
          </li>
        )
      })}
    </ol>
  )
}
