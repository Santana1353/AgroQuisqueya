'use client'

import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/components/panel/panel-shell'
import { ProductFormDialog } from '@/components/producer/product-form-dialog'
import { formatDOP, getCategoryName, type Product } from '@/lib/data'
import { CURRENT_PRODUCER_ID, useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ProducerProducts() {
  const { products, saveProduct, deleteProduct } = useApp()
  const params = useSearchParams()
  const [open, setOpen] = useState(params.get('nuevo') === '1')
  const [editing, setEditing] = useState<Product | null>(null)
  const mine = products.filter((p) => p.producerId === CURRENT_PRODUCER_ID)

  function openForm(product: Product | null) {
    setEditing(product)
    setOpen(true)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Mis productos"
        description={`${mine.length} productos publicados`}
        action={
          <Button onClick={() => openForm(null)}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Nuevo producto
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead className="hidden sm:table-cell">Detalle</TableHead>
              <TableHead className="hidden md:table-cell">Por mayor</TableHead>
              <TableHead>Inventario</TableHead>
              <TableHead className="hidden sm:table-cell">Estado</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mine.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image src={p.image || '/placeholder.svg'} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{getCategoryName(p.categoryId)}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden tabular-nums sm:table-cell">
                  {formatDOP(p.price)}/{p.unit}
                </TableCell>
                <TableCell className="hidden tabular-nums md:table-cell">
                  {p.wholesale ? `${formatDOP(p.wholesale.price)} · ${p.wholesale.minQty}+ ${p.unit}` : <span className="text-muted-foreground">—</span>}
                </TableCell>
                <TableCell className={cn('tabular-nums', p.stock < 100 && 'font-semibold text-destructive')}>
                  {p.stock.toLocaleString('es-DO')} {p.unit}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <span
                    className={cn(
                      'inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium',
                      p.active ? 'border-primary/30 bg-primary/10 text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {p.active ? 'Activo' : 'Oculto'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => openForm(p)} aria-label={`Editar ${p.name}`}>
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        deleteProduct(p.id)
                        toast.success(`${p.name} eliminado`)
                      }}
                      aria-label={`Eliminar ${p.name}`}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ProductFormDialog
        open={open}
        product={editing}
        onOpenChange={setOpen}
        onSave={(product) => {
          saveProduct(product)
          setOpen(false)
          toast.success(editing ? 'Producto actualizado' : 'Producto publicado en el catálogo')
        }}
      />
    </div>
  )
}
