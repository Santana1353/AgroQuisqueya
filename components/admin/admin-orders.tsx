'use client'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/components/panel/panel-shell'
import { StatusBadge } from '@/components/shared/status-badge'
import { formatDate, formatDOP, getProducer, orderCommission, orderTotal } from '@/lib/data'
import { useApp } from '@/lib/store'

export function AdminOrders() {
  const { orders } = useApp()
  const sorted = [...orders].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Transacciones" description="Todos los pedidos procesados en la plataforma." />
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pedido</TableHead>
              <TableHead className="hidden md:table-cell">Comprador</TableHead>
              <TableHead className="hidden lg:table-cell">Productor</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Comisión</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <p className="font-medium">{o.id}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.date)}</p>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {o.buyerName}
                  <span className="block text-xs text-muted-foreground capitalize">{o.buyerType}</span>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{getProducer(o.producerId)?.name}</TableCell>
                <TableCell>
                  <StatusBadge status={o.status} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatDOP(orderTotal(o))}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">
                  {o.status === 'cancelado' ? '—' : formatDOP(orderCommission(o))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
