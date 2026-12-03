
'use client'

import { useState } from 'react'
import { Store, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { PageHeader } from '@/components/panel/panel-shell'
import { StatusBadge } from '@/components/shared/status-badge'

import {
  formatDate,
  formatDOP,
  getStatusFlow,
  orderCommission,
  orderSubtotal,
  statusLabels,
  type Order,
  type OrderStatus,
} from '@/lib/data'

import { useApp } from '@/lib/store'

function nextStatus(order: Order) {
  const flow = getStatusFlow(order.fulfillment)
  const i = flow.indexOf(order.status)

  return i >= 0 && i < flow.length - 1
    ? flow[i + 1]
    : null
}

export function ProducerOrders() {
  const {
    orders,
    updateOrderStatus,
    currentUser,
    authReady,
  } = useApp()

  const [tab, setTab] = useState('activos')

  if (
    !authReady ||
    !currentUser ||
    currentUser.role !== 'productor'
  ) {
    return null
  }

  const producerId = currentUser.id

  const mine = orders.filter(
    (o) => o.producerId === producerId
  )

  const visible = mine.filter((o) =>
    tab === 'activos'
      ? !['entregado', 'cancelado'].includes(o.status)
      : ['entregado', 'cancelado'].includes(o.status)
  )

  function changeStatus(
    order: Order,
    status: OrderStatus
  ) {
    if (order.producerId !== producerId) {
      toast.error(
        'Este pedido no pertenece a tu cuenta.'
      )
      return
    }

    updateOrderStatus(order.id, status)

    toast.success(
      `${order.id}: ${statusLabels[status]}`
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Mis pedidos"
        description="Consulta y actualiza los pedidos de tus clientes."
      />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
      >
        <TabsList>
          <TabsTrigger value="activos">
            Activos
          </TabsTrigger>

          <TabsTrigger value="cerrados">
            Completados
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No tienes pedidos en esta sección.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {visible.map((o) => {
            const next = nextStatus(o)
            const subtotal = orderSubtotal(o)
            const commission = orderCommission(o)

            return (
              <li
                key={o.id}
                className="rounded-xl border bg-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b p-4">
                  <div>
                    <p className="font-semibold">
                      {o.buyerName}

                      <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-[11px] font-normal text-secondary-foreground capitalize">
                        {o.buyerType}
                      </span>
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {o.id} · {formatDate(o.date)}
                    </p>
                  </div>

                  <StatusBadge status={o.status} />
                </div>

                <div className="grid gap-4 p-4 sm:grid-cols-2">
                  <ul className="flex flex-col gap-1 text-sm">
                    {o.items.map((i) => (
                      <li
                        key={i.productId}
                        className="flex justify-between gap-2"
                      >
                        <span>
                          {i.qty} {i.unit} · {i.name}
                        </span>

                        <span className="tabular-nums text-muted-foreground">
                          {formatDOP(
                            i.qty * i.unitPrice
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="flex flex-col gap-1 text-sm sm:border-l sm:pl-4">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        Subtotal
                      </dt>

                      <dd className="tabular-nums">
                        {formatDOP(subtotal)}
                      </dd>
                    </div>

                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        Comisión plataforma
                      </dt>

                      <dd className="tabular-nums">
                        -{formatDOP(commission)}
                      </dd>
                    </div>

                    {o.deliveryFee > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">
                          Delivery
                        </dt>

                        <dd className="tabular-nums">
                          +{formatDOP(o.deliveryFee)}
                        </dd>
                      </div>
                    )}

                    <div className="flex justify-between border-t pt-1 font-semibold">
                      <dt>Recibes</dt>

                      <dd className="tabular-nums">
                        {formatDOP(
                          subtotal -
                            commission +
                            o.deliveryFee
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/40 px-4 py-3">
                  <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                    {o.fulfillment === 'delivery' ? (
                      <Truck
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Store
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}

                    <span>
                      {o.fulfillment === 'delivery'
                        ? 'Delivery: '
                        : 'Recogida: '}

                      {o.address}
                    </span>
                  </p>

                  {o.status !== 'entregado' &&
                    o.status !== 'cancelado' && (
                      <div className="flex gap-2">
                        {o.status === 'pendiente' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `¿Deseas rechazar ${o.id}?`
                                )
                              ) {
                                changeStatus(
                                  o,
                                  'cancelado'
                                )
                              }
                            }}
                          >
                            Rechazar
                          </Button>
                        )}

                        {next && (
                          <Button
                            size="sm"
                            onClick={() =>
                              changeStatus(o, next)
                            }
                          >
                            {o.status === 'pendiente'
                              ? 'Confirmar pedido'
                              : `Marcar: ${statusLabels[next]}`}
                          </Button>
                        )}
                      </div>
                    )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
