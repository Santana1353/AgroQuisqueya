
'use client'

import { useEffect, useState } from 'react'
import { Search, SearchX, RotateCcw } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  categories,
  getProducers,
  provinces,
} from '@/lib/data'

import { getUsers } from '@/lib/auth'
import { useApp } from '@/lib/store'
import { ProductCard } from '@/components/store/product-card'
import { cn } from '@/lib/utils'

const sortOptions = [
  {
    value: 'relevancia',
    label: 'Más relevantes',
  },
  {
    value: 'precio-asc',
    label: 'Menor precio',
  },
  {
    value: 'precio-desc',
    label: 'Mayor precio',
  },
  {
    value: 'mayoreo',
    label: 'Con precio al por mayor',
  },
]

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function Catalog() {
  const { products } = useApp()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('todas')
  const [province, setProvince] = useState('todas')
  const [producerFilter, setProducerFilter] = useState('todos')
  const [sort, setSort] = useState('relevancia')

  const [ready, setReady] = useState(false)
  const [revision, setRevision] = useState(0)

  // Actualizar los datos cuando se regresa al catálogo

  useEffect(() => {
    setReady(true)

    function refresh() {
      setRevision((previous) => previous + 1)
    }

    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)

    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  // Consultar productores registrados y activos

  const users = ready ? getUsers() : []

  const activeProducerIds = new Set(
    users
      .filter(
        (user) =>
          user.role === 'productor' &&
          user.active
      )
      .map((user) => user.id)
  )

  const availableProducers = ready
    ? getProducers().filter((producer) =>
        activeProducerIds.has(producer.id)
      )
    : []

  const producerMap = new Map(
    availableProducers.map((producer) => [
      producer.id,
      producer,
    ])
  )

  // Provincias de los productores registrados

  const allProvinces = Array.from(
    new Set([
      ...provinces,
      ...availableProducers.map(
        (producer) => producer.province
      ),
    ])
  )
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'es'))

  const provinceOptions = [
    {
      value: 'todas',
      label: 'Todo el país',
    },
    ...allProvinces.map((p) => ({
      value: p,
      label: p,
    })),
  ]

  // Filtrar productores según la provincia

  const filteredProducers = availableProducers
    .filter(
      (producer) =>
        province === 'todas' ||
        producer.province === province
    )
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'es')
    )

  const producerOptions = [
    {
      value: 'todos',
      label: 'Todos los productores',
    },
    ...filteredProducers.map((producer) => ({
      value: producer.id,
      label: producer.name,
    })),
  ]

  // Filtrar productos

  const search = normalizeText(query)

  let visible = ready
    ? products.filter((product) => {
        // Ocultar productos desactivados o agotados

        if (!product.active || product.stock <= 0) {
          return false
        }

        // Ocultar productos de productores desactivados

        const producer = producerMap.get(
          product.producerId
        )

        if (!producer) return false

        // Filtrar por categoría

        if (
          category !== 'todas' &&
          product.categoryId !== category
        ) {
          return false
        }

        // Filtrar por provincia

        if (
          province !== 'todas' &&
          producer.province !== province
        ) {
          return false
        }

        // Filtrar por productor

        if (
          producerFilter !== 'todos' &&
          product.producerId !== producerFilter
        ) {
          return false
        }

        // Buscar por nombre, productor o ubicación

        const categoryName =
          categories.find(
            (item) => item.id === product.categoryId
          )?.name ?? ''

        const searchableText = normalizeText(
          `${product.name}
           ${producer.name}
           ${producer.town}
           ${producer.province}
           ${categoryName}`
        )

        if (
          search &&
          !searchableText.includes(search)
        ) {
          return false
        }

        return true
      })
    : []

  // Ordenar productos

  if (sort === 'precio-asc') {
    visible = [...visible].sort(
      (a, b) => a.price - b.price
    )
  }

  if (sort === 'precio-desc') {
    visible = [...visible].sort(
      (a, b) => b.price - a.price
    )
  }

  if (sort === 'mayoreo') {
    visible = visible.filter(
      (product) => product.wholesale !== null
    )
  }

  // Limpiar todos los filtros

  function clearFilters() {
    setQuery('')
    setCategory('todas')
    setProvince('todas')
    setProducerFilter('todos')
    setSort('relevancia')
  }

  const hasFilters =
    query.trim() !== '' ||
    category !== 'todas' ||
    province !== 'todas' ||
    producerFilter !== 'todos' ||
    sort !== 'relevancia'

  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 md:py-12"
      data-revision={revision}
    >

      <div className="flex flex-col gap-1">

        <h2
          id="catalogo-title"
          className="font-serif text-2xl font-semibold tracking-tight md:text-3xl"
        >
          Productos disponibles
        </h2>

        <p className="text-sm text-muted-foreground">
          Precios fijados directamente por cada productor.
        </p>

      </div>

      {/* BUSCADOR */}

      <div className="mt-5">

        <div className="relative">

          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <label
            htmlFor="buscar"
            className="sr-only"
          >
            Buscar productos, productores o municipios
          </label>

          <Input
            id="buscar"
            type="search"
            value={query}
            onChange={(e) =>
              setQuery(e.target.value)
            }
            placeholder="Buscar tomate, mango, Barahona..."
            className="h-11 pl-9"
          />

        </div>

      </div>

      {/* FILTROS */}

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

        <Select
          items={provinceOptions}
          value={province}
          onValueChange={(value) => {
            setProvince(value ?? 'todas')
            setProducerFilter('todos')
          }}
        >
          <SelectTrigger
            className="h-11! w-full"
            aria-label="Filtrar por provincia"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {provinceOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={producerOptions}
          value={producerFilter}
          onValueChange={(value) =>
            setProducerFilter(value ?? 'todos')
          }
        >
          <SelectTrigger
            className="h-11! w-full"
            aria-label="Filtrar por productor"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {producerOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={sortOptions}
          value={sort}
          onValueChange={(value) =>
            setSort(value ?? 'relevancia')
          }
        >
          <SelectTrigger
            className="h-11! w-full"
            aria-label="Ordenar productos"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          className="h-11 w-full"
          onClick={clearFilters}
          disabled={!hasFilters}
        >
          <RotateCcw className="size-4" />
          Limpiar filtros
        </Button>

      </div>

      {/* CATEGORÍAS */}

      <div
        role="group"
        aria-label="Categorías"
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >

        {[
          {
            id: 'todas',
            name: 'Todas',
          },
          ...categories,
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={category === item.id}
            onClick={() => setCategory(item.id)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              category === item.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card hover:bg-muted'
            )}
          >
            {item.name}
          </button>
        ))}

      </div>

      {/* PRODUCTOS */}

      {!ready ? (
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Cargando productos...
          </p>
        </div>
      ) : (
        <>
          <p
            className="mt-4 text-sm text-muted-foreground"
            aria-live="polite"
          >
            {visible.length}{' '}
            {visible.length === 1
              ? 'producto disponible'
              : 'productos disponibles'}
          </p>

          {visible.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:gap-4">

              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}

            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">

              <SearchX
                className="size-8 text-muted-foreground"
                aria-hidden="true"
              />

              <p className="font-medium">
                No encontramos productos con esos filtros
              </p>

              <p className="text-sm text-muted-foreground">
                Prueba con otra categoría, provincia o productor.
              </p>

              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                >
                  Mostrar todos los productos
                </Button>
              )}

            </div>
          )}
        </>
      )}

    </section>
  )
}
