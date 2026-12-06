
'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  MapPin,
  Package,
  Store,
  Truck,
  CreditCard,
} from 'lucide-react'

import { Button, buttonVariants } from '@/components/ui/button'
import { toast } from 'sonner'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/shared/status-badge'
import { OrderTimeline } from '@/components/shared/order-timeline'

import {
  formatDate,
  formatDOP,
  getProducer,
  orderTotal,
  paymentMethodLabels,
} from '@/lib/data'

import { useApp } from '@/lib/store'

export function OrdersView() {
 const {
  orders,
  currentUser,
  authReady,
  cancelOrder,
} = useApp()

  const [tab, setTab] = useState('activos')

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">
          Cargando tus pedidos...
        </p>
      </div>
    )
  }

  if (
    !currentUser ||
    !currentUser.active ||
    currentUser.role !== 'comprador'
  ) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center">
        <Package className="size-10 text-muted-foreground" />

        <h1 className="font-serif text-2xl font-semibold">
          Mis pedidos
        </h1>

        <p className="text-muted-foreground">
          Inicia sesión como comprador para consultar tus pedidos.
        </p>

        <Link href="/login" className={buttonVariants()}>
          Iniciar sesión
        </Link>
      </div>
    )
  }

  const mine = orders
    .filter((order) => order.buyerId === currentUser.id)
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )

  const activeOrders = mine.filter(
    (order) =>
      !['entregado', 'cancelado'].includes(order.status)
  )

  const historyOrders = mine.filter(
    (order) =>
      ['entregado', 'cancelado'].includes(order.status)
  )

  const visible =
    tab === 'activos' ? activeOrders : historyOrders

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">

      <h1 className="font-serif text-3xl font-semibold tracking-tight">
        Mis pedidos
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        Consulta y da seguimiento a tus compras.
      </p>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="mt-4"
      >
        <TabsList>
          <TabsTrigger value="activos">
            En curso ({activeOrders.length})
          </TabsTrigger>

          <TabsTrigger value="historial">
            Historial ({historyOrders.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <Package
            className="size-8 text-muted-foreground"
            aria-hidden="true"
          />

          <p className="font-medium">
            {tab === 'activos'
              ? 'No tienes pedidos en curso'
              : 'Aún no hay pedidos en tu historial'}
          </p>

          <Link
            href="/"
            className={buttonVariants({
              variant: 'outline',
            })}
          >
            Explorar productos
          </Link>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">

          {visible.map((order) => {
            const producer = getProducer(order.producerId)

            const paymentLabel = order.paymentMethod
              ? paymentMethodLabels[order.paymentMethod]
              : 'Método no registrado'

            const paymentStatus =
              order.status === 'cancelado'
                ? 'Pedido cancelado'
                : order.paid
                  ? 'Pagado (demostración)'
                  : 'Pago pendiente'

            return (
              <li
                key={order.id}
                className="overflow-hidden rounded-xl border bg-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b p-4">
                  <div>
                    <p className="font-semibold">
                      {order.id}

                      <span className="font-normal text-muted-foreground">
                        {' · '}
                        {producer?.name ?? 'Productor'}
                      </span>
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.date)}
                    </p>
                  </div>

                  <StatusBadge status={order.status} />

{order.status === 'pendiente' && (
  <Button
    type="button"
    variant="destructive"
    size="sm"
    onClick={() => {
      const confirmed = window.confirm(
        `¿Deseas cancelar el pedido ${order.id}?`
      )

      if (!confirmed) return

      const cancelled = cancelOrder(order.id)

      if (cancelled) {
        toast.success('Pedido cancelado correctamente.')
      } else {
        toast.error(
          'No se pudo cancelar el pedido.'
        )
      }
    }}
  >
    Cancelar pedido
  </Button>
)}

                </div>

                <div className="p-4">
                  {order.status === 'pendiente' && (
                    <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      Tu pedido está pendiente de confirmación
                      por parte del productor.
                    </div>
                  )}

                  {order.status === 'cancelado' ? (
                    <p className="text-sm text-destructive">
                      Este pedido fue cancelado.
                    </p>
                  ) : (
                    <OrderTimeline order={order} />
                  )}
                </div>

                <ul className="flex flex-col gap-1 border-t px-4 py-3 text-sm">
                  {order.items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex justify-between gap-2"
                    >
                      <span>
                        {item.qty} {item.unit} · {item.name}
                      </span>

                      <span className="tabular-nums text-muted-foreground">
                        {formatDOP(item.qty * item.unitPrice)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-2 border-t bg-muted/40 px-4 py-3 text-sm">

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      {order.fulfillment === 'delivery' ? (
                        <Truck
                          className="size-4"
                          aria-hidden="true"
                        />
                      ) : (
                        <Store
                          className="size-4"
                          aria-hidden="true"
                        />
                      )}

                      {order.fulfillment === 'delivery'
                        ? 'Entrega a domicilio'
                        : 'Recogida en finca'}
                    </span>

                    <span>
                      {order.deliveryFee > 0
                        ? formatDOP(order.deliveryFee)
                        : 'Sin costo de delivery'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />

                    <span>{order.address}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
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
                        order.status === 'cancelado'
                          ? 'font-medium text-muted-foreground'
                          : order.paid
                            ? 'font-medium text-green-700'
                            : 'font-medium text-amber-600'
                      }
                    >
                      {paymentStatus}
                    </span>

                    <span className="font-semibold tabular-nums">
                      Total {formatDOP(orderTotal(order))}
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
