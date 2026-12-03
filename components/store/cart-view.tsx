'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBasket, Store, Trash2, Truck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { QuantityStepper } from '@/components/store/quantity-stepper'
import { OrderSummary } from '@/components/store/order-summary'
import { formatDOP, type Fulfillment } from '@/lib/data'
import { useApp } from '@/lib/store'
import { useCartGroups } from '@/lib/use-cart-groups'
import { cn } from '@/lib/utils'

export function CartView() {
  const { setCartQty, removeFromCart, setFulfillment } = useApp()
  const { groups, subtotal, delivery, total, savings } = useCartGroups()

  if (groups.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <ShoppingBasket className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-serif text-2xl font-semibold">Tu carrito está vacío</h1>
        <p className="text-sm text-muted-foreground">Explora productos frescos directamente de los productores.</p>
        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Carrito</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Tu compra se divide en {groups.length} {groups.length === 1 ? 'pedido' : 'pedidos'}, uno por productor.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <section key={group.producer.id} aria-label={`Pedido de ${group.producer.name}`} className="rounded-xl border bg-card">
              <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
                <div>
                  <p className="font-semibold">{group.producer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {group.producer.town}, {group.producer.province}
                  </p>
                </div>
                <p className="text-sm font-medium tabular-nums">{formatDOP(group.subtotal)}</p>
              </header>

              <ul className="divide-y">
                {group.lines.map((line) => {
                  const wholesale = line.unitPrice !== line.product.price
                  return (
                    <li key={line.product.id} className="flex gap-3 p-4">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={line.product.image || '/placeholder.svg'} alt="" fill sizes="80px" className="object-cover" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link href={`/productos/${line.product.id}`} className="font-medium hover:underline">
                              {line.product.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {formatDOP(line.unitPrice)}/{line.product.unit}
                              {wholesale && <span className="ml-1.5 rounded bg-highlight/20 px-1.5 py-0.5 font-medium text-highlight-foreground">Por mayor</span>}
                            </p>
                            {!wholesale && line.product.wholesale && (
                              <p className="mt-0.5 text-xs text-primary">
                                Desde {line.product.wholesale.minQty} {line.product.unit}: {formatDOP(line.product.wholesale.price)}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(line.product.id)}
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                            aria-label={`Eliminar ${line.product.name}`}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <QuantityStepper
                            size="sm"
                            value={line.qty}
                            max={line.product.stock}
                            onChange={(q) => setCartQty(line.product.id, q)}
                            label={`Cantidad de ${line.product.name}`}
                          />
                          <p className="text-sm font-semibold tabular-nums">{formatDOP(line.lineTotal)}</p>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <fieldset className="border-t p-4">
                <legend className="sr-only">Método de entrega para {group.producer.name}</legend>
                <p className="mb-2 text-sm font-medium" aria-hidden="true">
                  ¿Cómo lo recibes?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: 'delivery', label: 'Delivery', icon: Truck, enabled: group.producer.offersDelivery, detail: formatDOP(group.producer.deliveryFee) },
                      { value: 'pickup', label: 'Recoger', icon: Store, enabled: group.producer.offersPickup, detail: 'Gratis' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                        group.mode === opt.value && 'border-primary bg-secondary',
                        !opt.enabled && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <input
                        type="radio"
                        name={`entrega-${group.producer.id}`}
                        value={opt.value}
                        checked={group.mode === opt.value}
                        disabled={!opt.enabled}
                        onChange={() => setFulfillment(group.producer.id, opt.value as Fulfillment)}
                        className="sr-only"
                      />
                      <opt.icon className="size-4 shrink-0" aria-hidden="true" />
                      <span className="flex flex-col">
                        <span className="font-medium">{opt.label}</span>
                        <span className="text-xs text-muted-foreground">{opt.enabled ? opt.detail : 'No disponible'}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {group.mode === 'pickup' && (
                  <p className="mt-2 text-xs text-muted-foreground">Dirección de recogida: {group.producer.pickupAddress}</p>
                )}
              </fieldset>
            </section>
          ))}
        </div>

        <OrderSummary subtotal={subtotal} delivery={delivery} total={total} savings={savings}>
          <Link href="/checkout" className={cn(buttonVariants({ size: 'lg' }), 'mt-4 h-11 w-full')}>
            Continuar al pago
          </Link>
          <Link href="/" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">
            Seguir comprando
          </Link>
        </OrderSummary>
      </div>
    </div>
  )
}
