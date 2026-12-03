
'use client'

import Link from 'next/link'

import {
  AlertTriangle,
  Banknote,
  ClipboardList,
  Plus,
  TrendingUp,
} from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { PageHeader } from '@/components/panel/panel-shell'

import {
  COMMISSION_RATE,
  formatDate,
  formatDOP,
  getProducer,
  orderCommission,
  orderSubtotal,
} from '@/lib/data'

import { useApp } from '@/lib/store'

export function ProducerDashboard() {
  const {
    orders,
    products,
    currentUser,
    authReady,
  } = useApp()

  if (!authReady) {
    return (
      <p className="p-6 text-center text-muted-foreground">
        Cargando panel del productor...
      </p>
    )
  }

  if (
    !currentUser ||
    currentUser.role !== 'productor'
  ) {
    return null
  }

  const producerId = currentUser.id

  const producer = getProducer(producerId)

  const producerName =
    producer?.name ?? currentUser.name

  const producerOwner =
    producer?.owner ?? currentUser.name

  const producerProvince =
    producer?.province ?? currentUser.province

  const producerLocation = [
    producer?.town,
    producerProvince,
  ]
    .filter(Boolean)
    .join(', ')

  // Pedidos del productor conectado

  const mine = orders.filter(
    (o) =>
      o.producerId === producerId &&
      o.status !== 'cancelado'
  )

  const pending = mine.filter(
    (o) =>
      !['entregado', 'cancelado'].includes(o.status)
  )

  // Productos del productor conectado

  const myProducts = products.filter(
    (p) => p.producerId === producerId
  )

  // Estadísticas individuales

  const gross = mine.reduce(
    (s, o) => s + orderSubtotal(o),
    0
  )

  const commission = mine.reduce(
    (s, o) => s + orderCommission(o),
    0
  )

  const toSettle = mine
    .filter(
      (o) =>
        o.status === 'entregado' &&
        !o.settled
    )
    .reduce(
      (s, o) =>
        s +
        orderSubtotal(o) -
        orderCommission(o) +
        o.deliveryFee,
      0
    )

  const lowStock = myProducts.filter(
    (p) => p.active && p.stock < 100
  )

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Hola, ${producerOwner.split(' ')[0]}`}
        description={
          producerLocation
            ? `${producerName} · ${producerLocation}`
            : producerName
        }
        action={
          <Link
            href="/productor/productos?nuevo=1"
            className={buttonVariants()}
          >
            <Plus
              data-icon="inline-start"
              aria-hidden="true"
            />
            Publicar producto
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          tone="primary"
          label="Ventas brutas"
          value={formatDOP(gross)}
          hint={`${mine.length} pedidos`}
          icon={TrendingUp}
        />

        <StatCard
          label="Pedidos activos"
          value={String(pending.length)}
          hint="Requieren tu atención"
          icon={ClipboardList}
        />

        <StatCard
          label={`Comisión (${COMMISSION_RATE * 100}%)`}
          value={formatDOP(commission)}
          hint="Retenida por la plataforma"
          icon={Banknote}
        />

        <StatCard
          tone="highlight"
          label="Por liquidar"
          value={formatDOP(toSettle)}
          hint="Pedidos entregados"
          icon={Banknote}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border bg-card">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">
              Pedidos por atender
            </h2>

            <Link
              href="/productor/pedidos"
              className="text-sm text-primary hover:underline"
            >
              Ver todos
            </Link>
          </div>

          {pending.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No tienes pedidos pendientes.
            </p>
          ) : (
            <ul className="divide-y">
              {pending.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {o.buyerName}

                      {o.buyerType === 'comercial' && (
                        <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-[11px] text-secondary-foreground">
                          Comercial
                        </span>
                      )}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {o.id} · {formatDate(o.date)} ·{' '}
                      {o.fulfillment === 'delivery'
                        ? 'Delivery'
                        : 'Recogida'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatDOP(orderSubtotal(o))}
                    </span>

                    <StatusBadge status={o.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <AlertTriangle
              className="size-4 text-highlight"
              aria-hidden="true"
            />

            Inventario bajo
          </h2>

          {myProducts.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Todavía no tienes productos registrados.
            </p>
          ) : lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Todo tu inventario está en buen nivel.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {lowStock.map((p) => (
                <li
                  key={p.id}
                  className="flex justify-between"
                >
                  <span>{p.name}</span>

                  <span className="font-medium tabular-nums">
                    {p.stock} {p.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/productor/productos"
            className={buttonVariants({
              variant: 'outline',
              className: 'mt-4 w-full',
            })}
          >
            {myProducts.length === 0
              ? 'Registrar productos'
              : 'Actualizar inventario'}
          </Link>
        </section>
      </div>
    </div>
  )
}
