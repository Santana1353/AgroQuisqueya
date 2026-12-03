'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, CalendarDays, MapPin, PackageCheck, Star, Store, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { QuantityStepper } from '@/components/store/quantity-stepper'
import { ProductCard } from '@/components/store/product-card'
import { formatDate, formatDOP, getCategoryName, getProducer, getUnitPrice } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ProductDetail({ id }: { id: string }) {
  const { products, addToCart } = useApp()
  const product = products.find((p) => p.id === id)
  const [qty, setQty] = useState(1)

  if (!product) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-20 text-center">
        <p className="font-serif text-2xl font-semibold">Producto no encontrado</p>
        <Link href="/" className={buttonVariants()}>
          Volver al catálogo
        </Link>
      </div>
    )
  }

  const producer = getProducer(product.producerId)
  const unitPrice = getUnitPrice(product, qty)
  const isWholesale = unitPrice !== product.price
  const savings = (product.price - unitPrice) * qty
  const remainingForWholesale = product.wholesale ? Math.max(0, product.wholesale.minQty - qty) : 0
  const related = products.filter((p) => p.active && p.id !== product.id && p.producerId === product.producerId).slice(0, 4)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Volver al catálogo
      </Link>

      <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
          <Image src={product.image || '/placeholder.svg'} alt={product.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-sm font-medium text-primary">{getCategoryName(product.categoryId)}</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance md:text-4xl">{product.name}</h1>
            <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">{product.description}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              <dt className="sr-only">Cosecha</dt>
              <dd>Cosecha: {formatDate(product.harvest)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="size-4 text-muted-foreground" aria-hidden="true" />
              <dt className="sr-only">Disponibles</dt>
              <dd>
                {product.stock.toLocaleString('es-DO')} {product.unit} disponibles
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border bg-card p-4">
            <div className="grid grid-cols-2 gap-3">
              <div className={cn('rounded-lg border p-3', !isWholesale && 'border-primary bg-secondary')}>
                <p className="text-xs text-muted-foreground">Al detalle</p>
                <p className="font-serif text-xl font-semibold">
                  {formatDOP(product.price)}
                  <span className="font-sans text-xs font-normal text-muted-foreground">/{product.unit}</span>
                </p>
              </div>
              {product.wholesale ? (
                <div className={cn('rounded-lg border p-3', isWholesale && 'border-highlight bg-highlight/15')}>
                  <p className="text-xs text-muted-foreground">
                    Al por mayor · desde {product.wholesale.minQty} {product.unit}
                  </p>
                  <p className="font-serif text-xl font-semibold">
                    {formatDOP(product.wholesale.price)}
                    <span className="font-sans text-xs font-normal text-muted-foreground">/{product.unit}</span>
                  </p>
                </div>
              ) : (
                <div className="flex items-center rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                  Sin precio al por mayor
                </div>
              )}
            </div>

            {product.wholesale && (
              <div className="mt-4">
                {remainingForWholesale > 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Agrega <span className="font-semibold text-foreground">{remainingForWholesale} {product.unit}</span> más para obtener el precio al por mayor.
                  </p>
                ) : (
                  <p className="text-xs font-medium text-primary">Precio al por mayor aplicado · ahorras {formatDOP(savings)}</p>
                )}
                <Progress value={Math.min(100, (qty / product.wholesale.minQty) * 100)} className="mt-2" aria-label="Progreso hacia precio al por mayor" />
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <div className="flex items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} max={product.stock} label={`Cantidad en ${product.unit}`} />
                <span className="text-sm text-muted-foreground">{product.unit}</span>
              </div>
              <p className="text-right">
                <span className="block text-xs text-muted-foreground">Subtotal</span>
                <span className="font-serif text-2xl font-semibold">{formatDOP(unitPrice * qty)}</span>
              </p>
            </div>
            <Button
              size="lg"
              className="mt-4 h-11 w-full"
              disabled={product.stock === 0}
              onClick={() => {
                addToCart(product.id, qty)
                toast.success(`${qty} ${product.unit} de ${product.name} agregado al carrito`, {
                  action: { label: 'Ver carrito', onClick: () => (window.location.href = '/carrito') },
                })
              }}
            >
              {product.stock === 0 ? 'Agotado' : 'Agregar al carrito'}
            </Button>
          </div>

          {producer && (
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Vendido por</p>
                  <p className="font-semibold">{producer.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {producer.town}, {producer.province}
                  </p>
                </div>
                <p className="flex items-center gap-1 text-sm font-medium">
                  <Star className="size-4 fill-highlight text-highlight" aria-hidden="true" />
                  {producer.rating}
                  <span className="font-normal text-muted-foreground">({producer.sales})</span>
                </p>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{producer.bio}</p>
              <ul className="mt-3 flex flex-col gap-2 border-t pt-3 text-sm">
                <li className={cn('flex items-center gap-2', !producer.offersDelivery && 'text-muted-foreground line-through')}>
                  <Truck className="size-4" aria-hidden="true" />
                  Delivery {producer.offersDelivery ? `· ${formatDOP(producer.deliveryFee)}` : 'no disponible'}
                </li>
                <li className={cn('flex items-center gap-2', !producer.offersPickup && 'text-muted-foreground line-through')}>
                  <Store className="size-4" aria-hidden="true" />
                  Recogida {producer.offersPickup ? `· ${producer.pickupAddress}` : 'no disponible'}
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-12">
          <h2 id="related-title" className="font-serif text-xl font-semibold">
            Más de {producer?.name}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 md:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
