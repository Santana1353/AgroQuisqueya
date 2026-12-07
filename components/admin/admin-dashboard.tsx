
'use client'

import { useEffect, useState } from 'react'
import { Banknote, Percent, ShoppingCart, Users } from 'lucide-react'
import { StatCard } from '@/components/shared/stat-card'
import { PageHeader } from '@/components/panel/panel-shell'

import {
  formatDOP,
  orderCommission,
  orderSubtotal,
  producers,
} from '@/lib/data'

import { getUsers, type DemoUser } from '@/lib/auth'
import { useApp } from '@/lib/store'

export function AdminDashboard() {
  const { orders } = useApp()

  const [users, setUsers] = useState<DemoUser[]>([])

  useEffect(() => {
    const refreshUsers = () => {
      setUsers(getUsers())
    }

    refreshUsers()

    window.addEventListener('storage', refreshUsers)
    window.addEventListener('focus', refreshUsers)

    return () => {
      window.removeEventListener('storage', refreshUsers)
      window.removeEventListener('focus', refreshUsers)
    }
  }, [])

  const valid = orders.filter(
    (o) => o.status !== 'cancelado'
  )

  const gmv = valid.reduce(
    (s, o) => s + orderSubtotal(o),
    0
  )

  const commissions = valid.reduce(
    (s, o) => s + orderCommission(o),
    0
  )

  const buyers = users.filter(
    (u) => u.role === 'comprador'
  )

  const producerUsers = users.filter(
    (u) => u.role === 'productor'
  )

  const commercialShare = valid.length
    ? valid.filter(
        (o) => o.buyerType === 'comercial'
      ).length / valid.length
    : 0

  const individualShare = valid.length
    ? 1 - commercialShare
    : 0

  const byProducer = producerUsers
    .map((user) => ({
      producer: {
        id: user.id,
        name:
          producers.find((p) => p.id === user.id)?.name
          ?? user.name,
      },
      total: valid
        .filter((o) => o.producerId === user.id)
        .reduce((s, o) => s + orderSubtotal(o), 0),
    }))
    .sort((a, b) => b.total - a.total)

  const max = Math.max(
    1,
    ...byProducer.map((b) => b.total)
  )

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Métricas de la plataforma"
        description="Resumen general de actividad del marketplace."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          tone="primary"
          label="Volumen vendido"
          value={formatDOP(gmv)}
          hint={`${valid.length} pedidos válidos`}
          icon={ShoppingCart}
        />

        <StatCard
          tone="highlight"
          label="Comisiones (5%)"
          value={formatDOP(commissions)}
          hint="Ingreso de la plataforma"
          icon={Percent}
        />

        <StatCard
          label="Compradores"
          value={String(buyers.length)}
          hint={`${buyers.filter((b) => b.active).length} activos`}
          icon={Users}
        />

        <StatCard
          label="Productores"
          value={String(producerUsers.length)}
          hint={`${producerUsers.filter((p) => p.active).length} activos`}
          icon={Banknote}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">
            Ventas por productor
          </h2>

          <ul className="mt-4 flex flex-col gap-3">
            {byProducer.map(({ producer, total }) => (
              <li key={producer.id}>
                <div className="flex justify-between text-sm">
                  <span>{producer.name}</span>

                  <span className="font-medium tabular-nums">
                    {formatDOP(total)}
                  </span>
                </div>

                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(total / max) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">
            Tipo de comprador
          </h2>

          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-highlight"
              style={{
                width: `${commercialShare * 100}%`,
              }}
            />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border p-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="size-2.5 rounded-full bg-highlight"
                  aria-hidden="true"
                />
                Comercial
              </dt>

              <dd className="mt-1 font-serif text-2xl font-semibold">
                {Math.round(commercialShare * 100)}%
              </dd>
            </div>

            <div className="rounded-lg border p-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="size-2.5 rounded-full bg-secondary ring-1 ring-border"
                  aria-hidden="true"
                />
                Individual
              </dt>

              <dd className="mt-1 font-serif text-2xl font-semibold">
                {Math.round(individualShare * 100)}%
              </dd>
            </div>
          </dl>

          <p className="mt-3 text-xs text-muted-foreground">
            Porcentaje de pedidos según el tipo de cuenta
            del comprador.
          </p>
        </section>
      </div>
    </div>
  )
}
