
'use client'

import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageHeader } from '@/components/panel/panel-shell'
import { ProductFormDialog } from '@/components/producer/product-form-dialog'
import { formatDOP, getCategoryName, type Product } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ProducerProducts() {
  const {
    products,
    saveProduct,
    deleteProduct,
    currentUser,
    authReady,
  } = useApp()

  const params = useSearchParams()

  const [open, setOpen] = useState(
    params.get('nuevo') === '1'
  )

  const [editing, setEditing] =
    useState<Product | null>(null)

  if (!authReady || !currentUser ||
      currentUser.role !== 'productor') {
    return null
  }

  const producerId = currentUser.id

  const mine = products.filter(
    (p) => p.producerId === producerId
  )

  function openForm(product: Product | null) {
    if (product && product.producerId !== producerId) {
      return
    }

    setEditing(product)
    setOpen(true)
  }

  function handleDelete(product: Product) {
    if (product.producerId !== producerId) {
      toast.error('No puedes eliminar este producto.')
      return
    }

    if (!window.confirm(`¿Deseas eliminar ${product.name}?`)) {
      return
    }

    deleteProduct(product.id)
    toast.success(`${product.name} eliminado`)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Mis productos"
        description={`${mine.length} productos registrados`}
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
              <TableHead className="hidden sm:table-cell">
                Detalle
              </TableHead>
              <TableHead className="hidden md:table-cell">
                Por mayor
              </TableHead>
              <TableHead>Inventario</TableHead>
              <TableHead className="hidden sm:table-cell">
                Estado
              </TableHead>
              <TableHead className="text-right">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {mine.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  Todavía no tienes productos registrados.
                </TableCell>
              </TableRow>
            )}

            {mine.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image
                        src={p.image || '/placeholder.svg'}
                        alt={p.name}
                        fill
                        sizes="40px"
                        unoptimized={p.image?.startsWith('data:')}
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {p.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getCategoryName(p.categoryId)}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="hidden tabular-nums sm:table-cell">
                  {formatDOP(p.price)}/{p.unit}
                </TableCell>

                <TableCell className="hidden tabular-nums md:table-cell">
                  {p.wholesale
                    ? `${formatDOP(p.wholesale.price)} · ${p.wholesale.minQty}+ ${p.unit}`
                    : '—'}
                </TableCell>

                <TableCell
                  className={cn(
                    'tabular-nums',
                    p.stock < 100 &&
                      'font-semibold text-destructive'
                  )}
                >
                  {p.stock.toLocaleString('es-DO')} {p.unit}
                </TableCell>

                <TableCell className="hidden sm:table-cell">
                  <span
                    className={cn(
                      'inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium',
                      p.active
                        ? 'border-primary/30 bg-primary/10 text-primary'
                        : 'text-muted-foreground'
                    )}
                  >
                    {!p.active
                      ? 'Oculto'
                      : p.stock === 0
                        ? 'Agotado'
                        : 'Activo'}
                  </span>
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openForm(p)}
                      aria-label={`Editar ${p.name}`}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDelete(p)}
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
        key={producerId}
        producerId={producerId}
        open={open}
        product={editing}
        onOpenChange={setOpen}
        onSave={(product) => {
          if (
            product.producerId !== producerId ||
            (editing && editing.producerId !== producerId)
          ) {
            toast.error('No tienes permiso para modificar este producto.')
            return
          }

          saveProduct(product)
          setOpen(false)
          setEditing(null)

          toast.success(
            editing
              ? 'Producto actualizado'
              : 'Producto guardado correctamente'
          )
        }}
      />
    </div>
  )
}
