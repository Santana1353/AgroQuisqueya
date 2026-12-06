'use client'

import { useState } from 'react'
import { Store, Truck, Banknote, CreditCard, MapPin } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/panel/panel-shell'
import { StatusBadge } from '@/components/shared/status-badge'
import { AgroMap } from '@/components/shared/agro-map'
import { getProducer } from '@/lib/data'

import {
  formatDate,
  formatDOP,
  getStatusFlow,
  orderCommission,
  orderSubtotal,
  orderTotal,
  statusLabels,
  paymentMethodLabels,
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
    confirmOrderPayment,
    currentUser,
    authReady,
  } = useApp()

  const [tab, setTab] = useState('activos')

  if (
    !authReady ||
    !currentUser ||
    !currentUser.active ||
    currentUser.role !== 'productor'
  ) {
    return null
  }

  const producerId = currentUser.id

  const mine = orders
    .filter((o) => o.producerId === producerId)
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )

  const activeOrders = mine.filter(
    (o) => !['entregado', 'cancelado'].includes(o.status)
  )

  const closedOrders = mine.filter(
    (o) => ['entregado', 'cancelado'].includes(o.status)
  )

  const visible =
    tab === 'activos' ? activeOrders : closedOrders

  function changeStatus(
    order: Order,
    status: OrderStatus
  ) {
    if (order.producerId !== producerId) {
      toast.error('Este pedido no pertenece a tu cuenta.')
      return
    }

    if (
      order.status === 'entregado' ||
      order.status === 'cancelado'
    ) {
      return
    }

    if (status === 'cancelado') {
      if (order.status !== 'pendiente') {
        toast.error('Solo puedes rechazar pedidos pendientes.')
        return
      }
    } else if (nextStatus(order) !== status) {
      toast.error('Debes respetar el orden de los estados.')
      return
    }

    if (
      status === 'entregado' &&
      order.paymentMethod === 'efectivo' &&
      !order.paid
    ) {
      toast.error(
        'Primero debes confirmar la recepción del efectivo.'
      )
      return
    }

    updateOrderStatus(order.id, status)
  }

  function receivePayment(order: Order) {
    if (
      order.producerId !== producerId ||
      order.paymentMethod !== 'efectivo' ||
      order.paid
    ) {
      return
    }

    if (
      !['en_camino', 'listo_recoger', 'entregado']
        .includes(order.status)
    ) {
      toast.error(
        'El pedido todavía no está listo para recibir el pago.'
      )
      return
    }

    const confirmed = window.confirm(
      `¿Confirmar la recepción simulada de ${formatDOP(
        orderTotal(order)
      )} para el pedido ${order.id}?`
    )

    if (!confirmed) return

    confirmOrderPayment(order.id)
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
            Activos ({activeOrders.length})
          </TabsTrigger>

          <TabsTrigger value="cerrados">
            Completados ({closedOrders.length})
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

            const isClosed =
              o.status === 'entregado' ||
              o.status === 'cancelado'

            const cashPending =
              o.paymentMethod === 'efectivo' &&
              !o.paid &&
              o.status !== 'cancelado'

            const canReceiveCash =
              cashPending &&
              ['en_camino', 'listo_recoger', 'entregado']
                .includes(o.status)

            const mustConfirmPayment =
              next === 'entregado' && cashPending

            const paymentLabel = o.paymentMethod
              ? paymentMethodLabels[o.paymentMethod]
              : 'Método no registrado'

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

                {o.status === 'pendiente' && (
                  <div className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    Nuevo pedido. Debes confirmarlo antes de comenzar su preparación.
                  </div>
                )}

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
                          {formatDOP(i.qty * i.unitPrice)}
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
                      <dt>
                        {o.status === 'cancelado'
                          ? 'Total neto cancelado'
                          : 'Neto estimado'}
                      </dt>

                      <dd className="tabular-nums">
                        {formatDOP(
                          subtotal - commission + o.deliveryFee
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm">

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <CreditCard
                        className="size-4"
                        aria-hidden="true"
                      />

                      Método de pago
                    </span>

                    <span className="font-medium">
                      {paymentLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <span
                      className={
                        o.status === 'cancelado'
                          ? 'font-medium text-muted-foreground'
                          : o.paid
                            ? 'font-medium text-green-700'
                            : 'font-medium text-amber-600'
                      }
                    >
                      {o.status === 'cancelado'
                        ? 'Pedido cancelado'
                        : o.paid
                          ? 'Pagado (demostración)'
                          : 'Pago pendiente'}
                    </span>

                    <span className="font-semibold">
                      Total: {formatDOP(orderTotal(o))}
                    </span>
                  </div>

                  {canReceiveCash && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">

                      <p className="text-sm text-amber-800">
                        Confirma la recepción del efectivo cuando el cliente haya pagado.
                      </p>

                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={() => receivePayment(o)}
                      >
                        <Banknote className="size-4" />
                        Confirmar recepción del efectivo
                      </Button>
                    </div>
                  )}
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

                  {(() => {
                    const producerLocation =
                      o.producerLocation ?? getProducer(o.producerId)?.location
                    const mapLocations = [
                      ...(producerLocation
                        ? [{
                            id: `finca-${o.id}`,
                            name: 'Mi finca',
                            description: 'Ubicación de origen',
                            latitude: producerLocation.latitude,
                            longitude: producerLocation.longitude,
                            type: 'productor' as const,
                          }]
                        : []),
                      ...(o.fulfillment === 'delivery' && o.destinationLocation
                        ? [{
                            id: `destino-${o.id}`,
                            name: `Destino de ${o.buyerName}`,
                            description: o.address,
                            latitude: o.destinationLocation.latitude,
                            longitude: o.destinationLocation.longitude,
                            type: 'destino' as const,
                          }]
                        : []),
                    ]

                    return (
                      <div className="w-full border-t pt-4">
                        <h3 className="mb-2 flex items-center gap-2 font-semibold">
                          <MapPin className="size-4" />
                          Ubicación del pedido
                        </h3>
                        {mapLocations.length > 0 ? (
                          <AgroMap locations={mapLocations} height="300px" zoom={10} />
                        ) : (
                          <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                            Este pedido no tiene coordenadas guardadas. Verifica que la finca tenga ubicación configurada y que el comprador haya seleccionado su destino.
                          </p>
                        )}
                      </div>
                    )
                  })()}

                  {!isClosed && (
                    <div className="flex flex-wrap gap-2">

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
                              changeStatus(o, 'cancelado')
                            }
                          }}
                        >
                          Rechazar
                        </Button>
                      )}

                      {next && (
                        <Button
                          size="sm"
                          disabled={mustConfirmPayment}
                          onClick={() => changeStatus(o, next)}
                        >
                          {o.status === 'pendiente'
                            ? 'Confirmar pedido'
                            : `Marcar: ${statusLabels[next]}`}
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {mustConfirmPayment && (
                  <p className="px-4 pb-3 text-xs text-amber-600">
                    Debes confirmar el pago en efectivo antes de marcar el pedido como entregado.
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
