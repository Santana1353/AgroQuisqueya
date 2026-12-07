
'use client'

import { useState } from 'react'
import {
  Download,
  TrendingUp,
  Wallet,
  ReceiptText,
} from 'lucide-react'

import { PageHeader } from '@/components/panel/panel-shell'
import { StatCard } from '@/components/shared/stat-card'
import { Button } from '@/components/ui/button'

import {
  formatDate,
  formatDOP,
  orderCommission,
  orderSubtotal,
} from '@/lib/data'

import { useApp } from '@/lib/store'

export function ProducerReports() {
  const {
    orders,
    currentUser,
    authReady,
  } = useApp()

  const [period, setPeriod] = useState('all')

  if (
    !authReady ||
    !currentUser ||
    currentUser.role !== 'productor'
  ) {
    return null
  }

  const producerId = currentUser.id
  const now = new Date()

  const filtered = orders.filter((order) => {
    if (
      order.producerId !== producerId ||
      order.status === 'cancelado'
    ) {
      return false
    }

    if (period === 'all') return true

    const date = new Date(order.date)

    if (period === 'month') {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      )
    }

    if (period === 'year') {
      return date.getFullYear() === now.getFullYear()
    }

    return true
  })

  const gross = filtered.reduce(
    (sum, order) => sum + orderSubtotal(order),
    0
  )

  const commission = filtered.reduce(
    (sum, order) => sum + orderCommission(order),
    0
  )

  const delivered = filtered.filter(
    (order) => order.status === 'entregado'
  )

  const pendingSettlement = delivered
    .filter((order) => !order.settled)
    .reduce(
      (sum, order) =>
        sum +
        orderSubtotal(order) -
        orderCommission(order) +
        order.deliveryFee,
      0
    )

  const net = gross - commission

  function exportCsv() {
    if (filtered.length === 0) return

    const rows = [
      [
        'Pedido',
        'Fecha',
        'Comprador',
        'Estado',
        'Subtotal (RD$)',
        'Comisión (RD$)',
        'Delivery (RD$)',
        'Neto productos (RD$)',
      ],

      ...filtered.map((order) => [
        order.id,
        formatDate(order.date),
        order.buyerName,
        order.status,
        orderSubtotal(order).toFixed(2),
        orderCommission(order).toFixed(2),
        order.deliveryFee.toFixed(2),
        (
          orderSubtotal(order) -
          orderCommission(order)
        ).toFixed(2),
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            let value = String(cell)

            if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(value)) {
              value = "'" + value
            }

            return `"${value.replaceAll('"', '""')}"`
          })
          .join(',')
      )
      .join('\n')

    const blob = new Blob(
      ['\ufeff' + csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `reporte-${producerId}.csv`

    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Reportes de ventas"
        description="Consulta tus ventas, comisiones y montos pendientes de liquidación."
        action={
          <Button
            variant="outline"
            onClick={exportCsv}
            disabled={filtered.length === 0}
          >
            <Download data-icon="inline-start" />
            Exportar CSV
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          {
            value: 'all',
            label: 'Todo el historial',
          },
          {
            value: 'month',
            label: 'Este mes',
          },
          {
            value: 'year',
            label: 'Este año',
          },
        ].map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={
              period === item.value
                ? 'default'
                : 'outline'
            }
            onClick={() => setPeriod(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label="Ventas brutas"
          value={formatDOP(gross)}
          hint={`${filtered.length} pedidos incluidos`}
          icon={TrendingUp}
        />

        <StatCard
          label="Comisión AgroQuisqueya"
          value={formatDOP(commission)}
          hint="5% del subtotal de productos"
          icon={ReceiptText}
        />

        <StatCard
          label="Neto de productos"
          value={formatDOP(net)}
          hint="Ventas menos comisión"
          icon={Wallet}
        />

        <StatCard
          tone="highlight"
          label="Pendiente de liquidar"
          value={formatDOP(pendingSettlement)}
          hint="Pedidos entregados sin liquidar"
          icon={Wallet}
        />
      </div>

      <section className="mt-6 overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-4 py-3">
          <h2 className="font-semibold">
            Detalle de ventas
          </h2>
        </div>

        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            No hay ventas para este período.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">
                    Pedido
                  </th>

                  <th className="px-4 py-3">
                    Fecha
                  </th>

                  <th className="px-4 py-3">
                    Comprador
                  </th>

                  <th className="px-4 py-3">
                    Estado
                  </th>

                  <th className="px-4 py-3 text-right">
                    Subtotal
                  </th>

                  <th className="px-4 py-3 text-right">
                    Comisión
                  </th>

                  <th className="px-4 py-3 text-right">
                    Neto
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-medium">
                      {order.id}
                    </td>

                    <td className="px-4 py-3">
                      {formatDate(order.date)}
                    </td>

                    <td className="px-4 py-3">
                      {order.buyerName}
                    </td>

                    <td className="px-4 py-3 capitalize">
                      {order.status.replaceAll('_', ' ')}
                    </td>

                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatDOP(orderSubtotal(order))}
                    </td>

                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatDOP(orderCommission(order))}
                    </td>

                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatDOP(
                        orderSubtotal(order) -
                        orderCommission(order)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-3 text-xs text-muted-foreground">
        Los reportes muestran únicamente los pedidos
        de tu cuenta disponibles en este navegador.
        Los datos y las liquidaciones son simulados.
      </p>
    </div>
  )
}
