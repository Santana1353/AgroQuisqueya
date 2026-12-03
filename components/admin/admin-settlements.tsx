'use client'

import { CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/panel/panel-shell'
import { formatDOP, orderCommission, orderSubtotal, producers } from '@/lib/data'
import { useApp } from '@/lib/store'

export function AdminSettlements() {
  const { orders, settleOrders } = useApp()

  const rows = producers.map((producer) => {
    const pending = orders.filter((o) => o.producerId === producer.id && o.status === 'entregado' && !o.settled)
    const gross = pending.reduce((s, o) => s + orderSubtotal(o), 0)
    const commission = pending.reduce((s, o) => s + orderCommission(o), 0)
    const delivery = pending.reduce((s, o) => s + o.deliveryFee, 0)
    return { producer, pending, gross, commission, delivery, net: gross - commission + delivery }
  })
  const totalNet = rows.reduce((s, r) => s + r.net, 0)

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Liquidaciones"
        description="Pagos pendientes a productores por pedidos entregados, descontando la comisión del 5%."
        action={<p className="text-sm text-muted-foreground">Total por pagar: <span className="font-semibold text-foreground">{formatDOP(totalNet)}</span></p>}
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <li key={r.producer.id} className="flex flex-col rounded-xl border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{r.producer.name}</p>
                <p className="text-xs text-muted-foreground">
                  {r.pending.length} {r.pending.length === 1 ? 'pedido entregado' : 'pedidos entregados'} sin liquidar
                </p>
              </div>
              <p className="font-serif text-xl font-semibold tabular-nums">{formatDOP(r.net)}</p>
            </div>
            <dl className="mt-3 flex flex-col gap-1 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Ventas</dt>
                <dd className="tabular-nums">{formatDOP(r.gross)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Comisión retenida</dt>
                <dd className="tabular-nums">-{formatDOP(r.commission)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery cobrado</dt>
                <dd className="tabular-nums">+{formatDOP(r.delivery)}</dd>
              </div>
            </dl>
            {r.pending.length === 0 ? (
              <p className="mt-4 flex items-center gap-1.5 text-sm text-primary">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Al día
              </p>
            ) : (
              <Button
                className="mt-4"
                onClick={() => {
                  settleOrders(r.pending.map((o) => o.id))
                  toast.success(`Liquidación de ${formatDOP(r.net)} enviada a ${r.producer.name}`)
                }}
              >
                Liquidar {formatDOP(r.net)}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
