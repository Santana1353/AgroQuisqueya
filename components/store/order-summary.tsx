
import { formatDOP } from '@/lib/data'
import type { CartGroup } from '@/lib/use-cart-groups'

import type { ReactNode } from 'react'

export function OrderSummary({
  subtotal,
  delivery,
  total,
  savings,
  groups = [],
  children,
}: {
  subtotal: number
  delivery: number
  total: number
  savings: number
  groups?: CartGroup[]
  children?: ReactNode
}) {
  return (
    <div className="rounded-xl border bg-card p-4 md:sticky md:top-20">
      <h2 className="font-serif text-xl font-semibold">
        Factura de compra
      </h2>

      <p className="mt-1 text-xs text-muted-foreground">
        Detalle de los productos y servicios
      </p>

      <div className="my-4 border-t" />

      {groups.map((group) => (
        <section
          key={group.producer.id}
          className="mb-5"
        >
          <div className="mb-3">
            <h3 className="font-semibold text-sm">
              {group.producer.name}
            </h3>

            <p className="text-xs text-muted-foreground">
              {group.mode === 'delivery'
                ? 'Entrega a domicilio'
                : 'Recogida en el establecimiento'}
            </p>
          </div>

          <div className="space-y-3">
            {group.lines.map((line) => (
              <div
                key={line.product.id}
                className="text-sm"
              >
                <div className="flex justify-between gap-2">
                  <span className="font-medium">
                    {line.product.name}
                  </span>

                  <span className="shrink-0 tabular-nums">
                    {formatDOP(line.lineTotal)}
                  </span>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {line.qty} × {formatDOP(line.unitPrice)} / {line.product.unit}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Subtotal
              </span>
              <span className="tabular-nums">
                {formatDOP(group.subtotal)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Delivery
              </span>
              <span className="tabular-nums">
                {group.deliveryFee === 0
                  ? 'Gratis'
                  : formatDOP(group.deliveryFee)}
              </span>
            </div>

            <div className="flex justify-between font-semibold">
              <span>Total del pedido</span>
              <span className="tabular-nums">
                {formatDOP(group.subtotal + group.deliveryFee)}
              </span>
            </div>
          </div>

          <div className="mt-4 border-t" />
        </section>
      ))}

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            Subtotal de productos
          </span>
          <span className="tabular-nums">
            {formatDOP(subtotal)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-muted-foreground">
            Delivery total
          </span>
          <span className="tabular-nums">
            {delivery === 0 ? 'Gratis' : formatDOP(delivery)}
          </span>
        </div>

        {savings > 0 && (
          <div className="flex justify-between text-primary">
            <span>Ahorro al por mayor</span>
            <span className="tabular-nums">
              -{formatDOP(savings)}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-4">
        <span className="font-semibold">
          TOTAL A PAGAR
        </span>

        <span className="font-serif text-2xl font-bold tabular-nums">
          {formatDOP(total)}
        </span>
      </div>

      {children}
    </div>
  )
}
