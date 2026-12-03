import { formatDOP } from '@/lib/data'

export function OrderSummary({
  subtotal,
  delivery,
  total,
  savings,
  children,
}: {
  subtotal: number
  delivery: number
  total: number
  savings: number
  children?: React.ReactNode
}) {
  return (
    <div className="rounded-xl border bg-card p-4 md:sticky md:top-20">
      <h2 className="font-serif text-lg font-semibold">Resumen</h2>
      <dl className="mt-3 flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Productos</dt>
          <dd className="tabular-nums">{formatDOP(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Delivery</dt>
          <dd className="tabular-nums">{delivery === 0 ? 'Gratis' : formatDOP(delivery)}</dd>
        </div>
        {savings > 0 && (
          <div className="flex justify-between text-primary">
            <dt>Ahorro al por mayor</dt>
            <dd className="tabular-nums">-{formatDOP(savings)}</dd>
          </div>
        )}
        <div className="mt-1 flex items-baseline justify-between border-t pt-3">
          <dt className="font-medium">Total</dt>
          <dd className="font-serif text-2xl font-semibold tabular-nums">{formatDOP(total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  )
}
