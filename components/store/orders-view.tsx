'use client'

import Link from 'next/link'
import { MapPin, Package, Store, Truck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/shared/status-badge'
import { OrderTimeline } from '@/components/shared/order-timeline'
import { formatDate, formatDOP, getProducer, orderTotal } from '@/lib/data'
import { useApp, CURRENT_BUYER_ID } from '@/lib/store'
import { useState } from 'react'

export function OrdersView() {
  const { orders } = useApp()
  const [tab, setTab] = useState('activos')
  const mine = orders.filter((o) => o.buyerId === CURRENT_BUYER_ID)
  const visible = mine.filter((o) =>
    tab === 'activos' ? !['entregado', 'cancelado'].includes(o.status) : ['entregado', 'cancelado'].includes(o.status),
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Mis pedidos</h1>
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="mt-4">
        <TabsList>
          <TabsTrigger value="activos">En curso</TabsTrigger>
          <TabsTrigger value="historial">Historial</TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <Package className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">{tab === 'activos' ? 'No tienes pedidos en curso' : 'Aún no hay pedidos en tu historial'}</p>
          <Link href="/" className={buttonVariants({ variant: 'outline' })}>
            Explorar productos
          </Link>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {visible.map((order) => {
            const producer = getProducer(order.producerId)
            return (
              <li key={order.id} className="rounded-xl border bg-card">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b p-4">
                  <div>
                    <p className="font-semibold">
                      {order.id} <span className="font-normal text-muted-foreground">· {producer?.name}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.date)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="p-4">
                  <OrderTimeline order={order} />
                </div>
                <ul className="flex flex-col gap-1 border-t px-4 py-3 text-sm">
                  {order.items.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-2">
                      <span>
                        {item.qty} {item.unit} · {item.name}
                      </span>
                      <span className="tabular-nums text-muted-foreground">{formatDOP(item.qty * item.unitPrice)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/40 px-4 py-3 text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    {order.fulfillment === 'delivery' ? <Truck className="size-4" aria-hidden="true" /> : <Store className="size-4" aria-hidden="true" />}
                    <MapPin className="sr-only" aria-hidden="true" />
                    <span className="line-clamp-1">{order.address}</span>
                  </span>
                  <span className="font-semibold tabular-nums">Total {formatDOP(orderTotal(order))}</span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
