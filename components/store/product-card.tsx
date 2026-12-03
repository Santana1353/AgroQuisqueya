'use client'

import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Plus, Truck, Store } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { formatDOP, getProducer, type Product } from '@/lib/data'
import { useApp } from '@/lib/store'

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp()
  const producer = getProducer(product.producerId)
  const lowStock = product.stock > 0 && product.stock < 25
  const outOfStock = product.stock === 0

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={product.image || '/placeholder.svg'}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.wholesale && (
          <span className="absolute top-2 left-2 rounded-full bg-highlight px-2 py-0.5 text-[11px] font-semibold text-highlight-foreground">
            Precio al por mayor
          </span>
        )}
        {lowStock && (
          <span className="absolute top-2 right-2 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-destructive">
            Quedan {product.stock}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <h3 className="text-sm leading-snug font-semibold text-balance">
            <Link href={`/productos/${product.id}`} className="after:absolute after:inset-0">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {producer?.name} · {producer?.town}
            </span>
          </p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <p className="font-serif text-lg leading-none font-semibold">
              {formatDOP(product.price)}
              <span className="ml-0.5 font-sans text-xs font-normal text-muted-foreground">/{product.unit}</span>
            </p>
            {product.wholesale && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                {formatDOP(product.wholesale.price)} desde {product.wholesale.minQty} {product.unit}
              </p>
            )}
          </div>
          <Button
            size="icon"
            className="relative z-10 shrink-0"
            disabled={outOfStock}
            aria-label={`Agregar 1 ${product.unit} de ${product.name} al carrito`}
            onClick={() => {
              addToCart(product.id, 1)
              toast.success(`${product.name} agregado al carrito`)
            }}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
        <div className="flex gap-2 border-t pt-2 text-[11px] text-muted-foreground">
          {producer?.offersDelivery && (
            <span className="flex items-center gap-1">
              <Truck className="size-3" aria-hidden="true" /> Delivery
            </span>
          )}
          {producer?.offersPickup && (
            <span className="flex items-center gap-1">
              <Store className="size-3" aria-hidden="true" /> Recogida
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
