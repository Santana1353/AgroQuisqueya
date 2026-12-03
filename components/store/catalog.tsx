'use client'

import { useMemo, useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { categories, getProducer, provinces } from '@/lib/data'
import { useApp } from '@/lib/store'
import { ProductCard } from '@/components/store/product-card'
import { cn } from '@/lib/utils'

const sortOptions = [
  { value: 'relevancia', label: 'Más relevantes' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'mayoreo', label: 'Con precio al por mayor' },
]

const provinceOptions = [{ value: 'todas', label: 'Todo el país' }, ...provinces.map((p) => ({ value: p, label: p }))]

export function Catalog() {
  const { products } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('todas')
  const [province, setProvince] = useState('todas')
  const [sort, setSort] = useState('relevancia')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = products.filter((p) => {
      if (!p.active) return false
      const producer = getProducer(p.producerId)
      if (category !== 'todas' && p.categoryId !== category) return false
      if (province !== 'todas' && producer?.province !== province) return false
      if (q && !`${p.name} ${producer?.name} ${producer?.town}`.toLowerCase().includes(q)) return false
      return true
    })
    if (sort === 'precio-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'precio-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'mayoreo') list = list.filter((p) => p.wholesale)
    return list
  }, [products, query, category, province, sort])

  return (
    <section id="catalogo" aria-labelledby="catalogo-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8 md:py-12">
      <div className="flex flex-col gap-1">
        <h2 id="catalogo-title" className="font-serif text-2xl font-semibold tracking-tight md:text-3xl">
          Productos disponibles
        </h2>
        <p className="text-sm text-muted-foreground">Precios fijados directamente por cada productor.</p>
      </div>

      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="buscar" className="sr-only">
            Buscar productos, productores o municipios
          </label>
          <Input
            id="buscar"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar tomate, aguacate, Constanza..."
            className="h-11 pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex">
          <Select items={provinceOptions} value={province} onValueChange={(v) => setProvince(v ?? 'todas')}>
            <SelectTrigger className="h-11! w-full md:w-44" aria-label="Filtrar por provincia">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {provinceOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={sortOptions} value={sort} onValueChange={(v) => setSort(v ?? 'relevancia')}>
            <SelectTrigger className="h-11! w-full md:w-52" aria-label="Ordenar productos">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div role="group" aria-label="Categorías" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[{ id: 'todas', name: 'Todas' }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              category === c.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted',
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'producto' : 'productos'}
      </p>

      {visible.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:gap-4">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
          <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">No encontramos productos con esos filtros</p>
          <p className="text-sm text-muted-foreground">Prueba otra categoría o provincia.</p>
        </div>
      )}
    </section>
  )
}
