
'use client'

import { useEffect, useState } from 'react'

import {
  Search,
  SearchX,
  RotateCcw,
  MapPin,
  Map as MapIcon,
} from 'lucide-react'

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
} from '@/lib/data'

import { getUsers } from '@/lib/auth'
import { useApp } from '@/lib/store'
import { ProductCard } from '@/components/store/product-card'

import {
  AgroMap,
  type AgroMapLocation,
} from '@/components/shared/agro-map'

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

// Coordenadas aproximadas de demostración

const municipalityCoordinates: Record<
  string,
  [number, number]
> = {
  constanza: [18.9092, -70.7449],
  moca: [19.3935, -70.5259],
  bani: [18.2796, -70.3319],
  jarabacoa: [19.1218, -70.6422],
  barahona: [18.2085, -71.1008],
  'santa cruz de barahona': [18.2085, -71.1008],
  'la vega': [19.2221, -70.5296],
  santiago: [19.4517, -70.6970],
  'santo domingo': [18.4861, -69.9312],
  azua: [18.4532, -70.7349],
  'san juan': [18.8059, -71.2299],
  'monte plata': [18.8070, -69.7830],
}

const provinceCoordinates: Record<
  string,
  [number, number]
> = {
  barahona: [18.2085, -71.1008],
  'la vega': [19.2221, -70.5296],
  santiago: [19.4517, -70.6970],
  espaillat: [19.3935, -70.5259],
  peravia: [18.2796, -70.3319],
  'san juan': [18.8059, -71.2299],
  'monte plata': [18.8070, -69.7830],
  azua: [18.4532, -70.7349],
  'santo domingo': [18.4861, -69.9312],
  'distrito nacional': [18.4861, -69.9312],
  'san cristobal': [18.4167, -70.1092],
  'san pedro de macoris': [18.4616, -69.2972],
  'la romana': [18.4273, -68.9728],
  'la altagracia': [18.6150, -68.7079],
  'puerto plata': [19.7934, -70.6884],
  duarte: [19.3000, -70.2526],
  samana: [19.2056, -69.3369],
  'maria trinidad sanchez': [19.3832, -69.8474],
  'hermanas mirabal': [19.3776, -70.4176],
  'sanchez ramirez': [19.0527, -70.1494],
  'monsenor nouel': [18.9369, -70.4092],
  'el seibo': [18.7656, -69.0389],
  'hato mayor': [18.7628, -69.2568],
  'san jose de ocoa': [18.5466, -70.5063],
  'elias pina': [18.8770, -71.7020],
  independencia: [18.4923, -71.8502],
  bahoruco: [18.4814, -71.4197],
  pedernales: [18.0384, -71.7440],
  dajabon: [19.5488, -71.7083],
  'monte cristi': [19.8483, -71.6450],
  'santiago rodriguez': [19.4770, -71.3410],
  valverde: [19.5519, -71.0781],
}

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
  const [producerFilter, setProducerFilter] =
    useState('todos')

  const [sort, setSort] = useState('relevancia')

  const [ready, setReady] = useState(false)
  const [revision, setRevision] = useState(0)

  const [showMap, setShowMap] = useState(false)

  // Actualizar datos del catálogo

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

  // Productos activos que tienen existencias
  // y pertenecen a productores activos

  const availableProducts = ready
    ? products.filter(
        (product) =>
          product.active &&
          product.stock > 0 &&
          activeProducerIds.has(product.producerId)
      )
    : []

  // Solo productores con al menos un producto disponible

  const availableProducerIds = new Set(
    availableProducts.map((product) => product.producerId)
  )

  const availableProducers = ready
    ? getProducers().filter(
        (producer) =>
          activeProducerIds.has(producer.id) &&
          availableProducerIds.has(producer.id)
      )
    : []

  const producerMap = new Map(
    availableProducers.map((producer) => [
      producer.id,
      producer,
    ])
  )

  // Mostrar únicamente provincias con productos disponibles

  const allProvinces = Array.from(
    new Map(
      availableProducers
        .filter((producer) => producer.province)
        .map((producer) => [
          normalizeText(producer.province),
          producer.province,
        ])
    ).values()
  ).sort((a, b) => a.localeCompare(b, 'es'))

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

  // Filtrar productores según la provincia seleccionada

  const filteredProducers = availableProducers
    .filter(
      (producer) =>
        province === 'todas' ||
        normalizeText(producer.province) === normalizeText(province)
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

  // Preparar ubicaciones del mapa

  const mapLocations: AgroMapLocation[] = []

  const selectedProducers = filteredProducers.filter(
    (producer) =>
      producerFilter === 'todos' ||
      producer.id === producerFilter
  )

  for (const producer of selectedProducers) {
    const town = normalizeText(producer.town)
    const producerProvince = normalizeText(
      producer.province
    )

    const coordinates =
      municipalityCoordinates[town] ??
      provinceCoordinates[producerProvince]

    // No mostrar ubicaciones desconocidas

    if (!coordinates) continue

    const location: AgroMapLocation = {
      id: producer.id,
      name: producer.name,
      latitude: coordinates[0],
      longitude: coordinates[1],
      type: 'productor',
      description: [
        producer.town,
        producer.province,
        'Ubicación aproximada de demostración',
      ]
        .filter(Boolean)
        .join(' · '),
    }

    mapLocations.push(location)
  }

  // Filtrar productos

  const search = normalizeText(query)

  let visible = ready
    ? products.filter((product) => {
        if (!product.active || product.stock <= 0) {
          return false
        }

        const producer = producerMap.get(
          product.producerId
        )

        if (!producer) return false

        if (
          category !== 'todas' &&
          product.categoryId !== category
        ) {
          return false
        }

        if (
          province !== 'todas' &&
          normalizeText(producer.province) !== normalizeText(province)
        ) {
          return false
        }

        if (
          producerFilter !== 'todos' &&
          product.producerId !== producerFilter
        ) {
          return false
        }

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

  // Limpiar filtros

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
      {/* ENCABEZADO */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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

        <Button
          type="button"
          variant={showMap ? 'default' : 'outline'}
          onClick={() => setShowMap(!showMap)}
          aria-expanded={showMap}
          aria-controls="mapa-productores"
          disabled={!ready}
        >
          <MapIcon className="size-4" />

          {showMap
            ? 'Ocultar mapa'
            : 'Ver mapa de productores'}
        </Button>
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

      {/* MAPA DE PRODUCTORES */}

      {showMap && ready && (
        <div
          id="mapa-productores"
          className="mt-5 space-y-4 rounded-xl border bg-card p-4"
        >
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <MapPin className="size-5 text-primary" />
            </div>

            <div>
              <h3 className="font-semibold">
                Ubicación de nuestros productores
              </h3>

              <p className="text-sm text-muted-foreground">
                Selecciona un marcador para conocer
                el nombre y la ubicación del productor.
              </p>
            </div>
          </div>

          {mapLocations.length > 0 ? (
            <>
              <AgroMap
                locations={mapLocations}
                height="420px"
                zoom={8}
              />

              <p
                className="text-sm text-muted-foreground"
                aria-live="polite"
              >
                {mapLocations.length}{' '}
                {mapLocations.length === 1
                  ? 'productor ubicado'
                  : 'productores ubicados'}
              </p>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {mapLocations.map((location) => (
                  <div
                    key={location.id}
                    className="flex items-start gap-2 rounded-lg border p-3"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />

                    <div>
                      <p className="text-sm font-medium">
                        {location.name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {location.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <MapPin className="mx-auto mb-2 size-8 text-muted-foreground" />

              <p className="font-medium">
                No hay ubicaciones disponibles
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Prueba seleccionando otra provincia
                o productor.
              </p>
            </div>
          )}

          {selectedProducers.length > mapLocations.length && (
            <p className="text-sm text-muted-foreground">
              Algunos productores todavía no tienen
              una ubicación disponible en el mapa.
            </p>
          )}

          <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Las ubicaciones son aproximadas y se
            utilizan únicamente para la demostración
            del proyecto. No representan ubicaciones
            GPS verificadas.
          </div>
        </div>
      )}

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
