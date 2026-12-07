
'use client'

import { useState } from 'react'
import Image from 'next/image'

import {
  Package,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ImageOff,
} from 'lucide-react'

import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/panel/panel-shell'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  formatDOP,
  getProducer,
  getProducers,
  getCategoryName,
  type Product,
} from '@/lib/data'

import { useApp } from '@/lib/store'

export function AdminProducts() {
  const {
    products,
    saveProduct,
    currentUser,
    authReady,
  } = useApp()

  const [query, setQuery] = useState('')
  const [producerFilter, setProducerFilter] = useState('todos')
  const [categoryFilter, setCategoryFilter] = useState('todas')
  const [statusFilter, setStatusFilter] = useState('todos')

  if (
    !authReady ||
    !currentUser ||
    !currentUser.active ||
    currentUser.role !== 'admin'
  ) {
    return null
  }

  const producers = getProducers()

  const categories = Array.from(
    new Set(products.map((p) => p.categoryId))
  ).map((id) => ({
    id,
    name: getCategoryName(id),
  }))

  // ESTADÍSTICAS GENERALES

  const totalProducts = products.length

  const activeProducts = products.filter(
    (p) => p.active && p.stock > 0
  ).length

  const inactiveProducts = products.filter(
    (p) => !p.active
  ).length

  const outOfStockProducts = products.filter(
    (p) => p.active && p.stock <= 0
  ).length

  // FILTRAR PRODUCTOS

  const visibleProducts = products
    .filter((product) => {
      const producer = getProducer(product.producerId)

      const search = query.trim().toLowerCase()

      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        (producer?.name ?? '').toLowerCase().includes(search) ||
        getCategoryName(product.categoryId)
          .toLowerCase()
          .includes(search)

      const matchesProducer =
        producerFilter === 'todos' ||
        product.producerId === producerFilter

      const matchesCategory =
        categoryFilter === 'todas' ||
        product.categoryId === categoryFilter

      const matchesStatus =
        statusFilter === 'todos' ||
        (
          statusFilter === 'activos' &&
          product.active &&
          product.stock > 0
        ) ||
        (
          statusFilter === 'inactivos' &&
          !product.active
        ) ||
        (
          statusFilter === 'agotados' &&
          product.active &&
          product.stock <= 0
        )

      return (
        matchesSearch &&
        matchesProducer &&
        matchesCategory &&
        matchesStatus
      )
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'es')
    )

  // ACTIVAR O DESACTIVAR PRODUCTO

  function changeProductStatus(
    product: Product,
    active: boolean
  ) {
    if (
      !currentUser ||
      currentUser.role !== 'admin' ||
      !currentUser.active
    ) {
      toast.error('No tienes permisos para realizar esta acción.')
      return
    }

    const confirmed = window.confirm(
      active
        ? `¿Deseas activar el producto "${product.name}"?`
        : `¿Deseas desactivar el producto "${product.name}"?`
    )

    if (!confirmed) return

    saveProduct({
      ...product,
      active,
    })

    toast.success(
      active
        ? 'Producto activado correctamente.'
        : 'Producto desactivado correctamente.'
    )
  }

  // LIMPIAR FILTROS

  function clearFilters() {
    setQuery('')
    setProducerFilter('todos')
    setCategoryFilter('todas')
    setStatusFilter('todos')
  }

  const stats = [
    {
      label: 'Total de productos',
      value: totalProducts,
      icon: Package,
      color: 'text-primary',
    },
    {
      label: 'Disponibles',
      value: activeProducts,
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      label: 'Desactivados',
      value: inactiveProducts,
      icon: XCircle,
      color: 'text-red-600',
    },
    {
      label: 'Agotados',
      value: outOfStockProducts,
      icon: AlertTriangle,
      color: 'text-amber-600',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl">

      <PageHeader
        title="Gestión de productos"
        description="Consulta y administra los productos publicados por los productores de AgroQuisqueya."
      />

      {/* ESTADÍSTICAS */}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  {stat.label}
                </p>

                <Icon
                  className={`size-5 shrink-0 ${stat.color}`}
                />
              </div>

              <p className="mt-3 text-3xl font-semibold tabular-nums">
                {stat.value}
              </p>
            </div>
          )
        })}
      </div>

      {/* BUSCADOR Y FILTROS */}

      <section className="rounded-xl border bg-card p-4">

        <h2 className="font-semibold">
          Productos registrados
        </h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">

          <div className="flex flex-col gap-2">
            <label
              htmlFor="buscar-producto"
              className="text-sm font-medium"
            >
              Buscar
            </label>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="buscar-producto"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nombre del producto..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="filtro-productor"
              className="text-sm font-medium"
            >
              Productor
            </label>

            <select
              id="filtro-productor"
              value={producerFilter}
              onChange={(e) => setProducerFilter(e.target.value)}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="todos">
                Todos los productores
              </option>

              {producers.map((producer) => (
                <option
                  key={producer.id}
                  value={producer.id}
                >
                  {producer.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="filtro-categoria"
              className="text-sm font-medium"
            >
              Categoría
            </label>

            <select
              id="filtro-categoria"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="todas">
                Todas las categorías
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="filtro-estado"
              className="text-sm font-medium"
            >
              Estado
            </label>

            <select
              id="filtro-estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="todos">Todos</option>
              <option value="activos">Disponibles</option>
              <option value="inactivos">Desactivados</option>
              <option value="agotados">Agotados</option>
            </select>
          </div>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

          <p className="text-sm text-muted-foreground">
            Mostrando {visibleProducts.length} de {totalProducts} productos
          </p>

          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
          >
            Limpiar filtros
          </Button>

        </div>

        {/* TABLA DE PRODUCTOS */}

        <div className="mt-4 overflow-x-auto rounded-lg border">

          <Table className="min-w-225">

            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead>Productor</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Mayoreo</TableHead>
                <TableHead>Inventario</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Activo</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>

              {visibleProducts.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No se encontraron productos con estos filtros.
                  </TableCell>
                </TableRow>
              ) : (
                visibleProducts.map((product) => {
                  const producer = getProducer(
                    product.producerId
                  )

                  const status = !product.active
                    ? 'Desactivado'
                    : product.stock <= 0
                      ? 'Agotado'
                      : 'Disponible'

                  const statusColor = !product.active
                    ? 'bg-red-100 text-red-700'
                    : product.stock <= 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-green-100 text-green-700'

                  return (
                    <TableRow key={product.id}>

                      <TableCell>
                        <div className="flex items-center gap-3">

                          <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">

                            {product.image ? (
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="48px"
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <ImageOff className="size-5 text-muted-foreground" />
                            )}

                          </div>

                          <div>
                            <p className="font-medium">
                              {product.name}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              Unidad: {product.unit}
                            </p>
                          </div>

                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium">
                          {producer?.name ?? 'Productor no encontrado'}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {producer?.province ?? ''}
                        </p>
                      </TableCell>

                      <TableCell>
                        {getCategoryName(product.categoryId)}
                      </TableCell>

                      <TableCell className="tabular-nums">
                        {formatDOP(product.price)}
                      </TableCell>

                      <TableCell>
                        {product.wholesale ? (
                          <div>
                            <p className="font-medium tabular-nums">
                              {formatDOP(product.wholesale.price)}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              Desde {product.wholesale.minQty} {product.unit}
                            </p>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">
                            No disponible
                          </span>
                        )}
                      </TableCell>

                      <TableCell>
                        <span
                          className={
                            product.stock <= 0
                              ? 'font-medium text-red-600'
                              : product.stock < 100
                                ? 'font-medium text-amber-600'
                                : 'font-medium'
                          }
                        >
                          {product.stock} {product.unit}
                        </span>
                      </TableCell>

                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusColor}`}
                        >
                          {status}
                        </span>
                      </TableCell>

                      <TableCell>
                        <Switch
                          checked={product.active}
                          onCheckedChange={(checked) =>
                            changeProductStatus(
                              product,
                              checked
                            )
                          }
                          aria-label={`Cambiar disponibilidad de ${product.name}`}
                        />
                      </TableCell>

                    </TableRow>
                  )
                })
              )}

            </TableBody>
          </Table>

        </div>

        <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          El administrador puede activar o desactivar productos.
          Los precios, las cantidades y las demás características
          son responsabilidad del productor.
        </div>

      </section>

    </div>
  )
}
