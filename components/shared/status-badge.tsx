import { statusLabels, type OrderStatus } from '@/lib/data'
import { cn } from '@/lib/utils'

const styles: Record<OrderStatus, string> = {
  pendiente: 'bg-highlight/20 text-highlight-foreground border-highlight/40',
  confirmado: 'bg-secondary text-secondary-foreground border-primary/20',
  preparando: 'bg-secondary text-secondary-foreground border-primary/20',
  en_camino: 'bg-primary/10 text-primary border-primary/30',
  listo_recoger: 'bg-primary/10 text-primary border-primary/30',
  entregado: 'bg-primary text-primary-foreground border-primary',
  cancelado: 'bg-destructive/10 text-destructive border-destructive/30',
}

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium whitespace-nowrap',
        styles[status],
        className,
      )}
    >
      {statusLabels[status]}
    </span>
  )
}
