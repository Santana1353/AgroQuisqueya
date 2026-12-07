
'use client'

import Link from 'next/link'
import { ShoppingBasket, Store, Trash2, Truck } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { QuantityStepper } from '@/components/store/quantity-stepper'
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

        <h1 className="font-serif text-2xl font-semibold">
          Tu carrito está vacío
        </h1>

        <p className="text-sm text-muted-foreground">
          Explora productos frescos directamente de los productores.
        </p>

        <Link href="/" className={buttonVariants({ size: 'lg' })}>
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">
        Mi carrito
      </h1>

      <p className="mt-1 text-sm text-muted-foreground">
        Tu compra se divide en {groups.length}{' '}
        {groups.length === 1 ? 'pedido' : 'pedidos'}, uno por productor.
      </p>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_340px]">

        {/* PRODUCTOS DEL CARRITO */}
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <section
              key={group.producer.id}
              aria-label={`Pedido de ${group.producer.name}`}
              className="rounded-xl border bg-card"
            >
              <header className="flex flex-col gap-2 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Store className="size-4 text-primary" />
                    <p className="font-semibold">
                      {group.producer.name}
                    </p>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {group.producer.town}, {group.producer.province}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs text-muted-foreground">
                    Subtotal del productor
                  </p>

                  <p className="text-lg font-semibold tabular-nums">
                    {formatDOP(group.subtotal)}
                  </p>
                </div>
              </header>

              <ul className="divide-y">
                {group.lines.map((line) => {
                  const wholesale = line.unitPrice !== line.product.price

                  return (
                    <li key={line.product.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/productos/${line.product.id}`}
                            className="font-medium hover:underline"
                          >
                            {line.product.name}
                          </Link>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDOP(line.unitPrice)}/{line.product.unit}

                            {wholesale && (
                              <span className="ml-1.5 rounded bg-highlight/20 px-1.5 py-0.5 font-medium text-highlight-foreground">
                                Por mayor
                              </span>
                            )}
                          </p>

                          {!wholesale && line.product.wholesale && (
                            <p className="mt-1 text-xs text-primary">
                              Desde {line.product.wholesale.minQty}{' '}
                              {line.product.unit}:{' '}
                              {formatDOP(line.product.wholesale.price)}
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

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <QuantityStepper
                          size="sm"
                          value={line.qty}
                          max={line.product.stock}
                          onChange={(q) => setCartQty(line.product.id, q)}
                          label={`Cantidad de ${line.product.name}`}
                        />

                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            Importe
                          </p>

                          <p className="text-sm font-semibold tabular-nums">
                            {formatDOP(line.lineTotal)}
                          </p>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-3">
                <span className="text-sm font-medium">
                  Subtotal de {group.producer.name}
                </span>

                <span className="font-semibold tabular-nums">
                  {formatDOP(group.subtotal)}
                </span>
              </div>

              {/* OPCIONES DE ENTREGA */}
              <fieldset className="border-t p-4">
                <legend className="sr-only">
                  Método de entrega para {group.producer.name}
                </legend>

                <p className="mb-2 text-sm font-medium" aria-hidden="true">
                  ¿Cómo lo recibes?
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        value: 'delivery',
                        label: 'Delivery',
                        icon: Truck,
                        enabled: group.producer.offersDelivery,
                        detail: formatDOP(group.producer.deliveryFee),
                      },
                      {
                        value: 'pickup',
                        label: 'Recoger',
                        icon: Store,
                        enabled: group.producer.offersPickup,
                        detail: 'Gratis',
                      },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                        group.mode === opt.value &&
                          'border-primary bg-secondary',
                        !opt.enabled && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <input
                        type="radio"
                        name={`entrega-${group.producer.id}`}
                        value={opt.value}
                        checked={group.mode === opt.value}
                        disabled={!opt.enabled}
                        onChange={() =>
                          setFulfillment(
                            group.producer.id,
                            opt.value as Fulfillment,
                          )
                        }
                        className="sr-only"
                      />

                      <opt.icon className="size-4 shrink-0" aria-hidden="true" />

                      <span className="flex flex-col">
                        <span className="font-medium">{opt.label}</span>

                        <span className="text-xs text-muted-foreground">
                          {opt.enabled ? opt.detail : 'No disponible'}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>

                {group.mode === 'pickup' && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Dirección de recogida: {group.producer.pickupAddress}
                  </p>
                )}
              </fieldset>
            </section>
          ))}
        </div>

        {/* FACTURA DE COMPRA */}
        <aside className="h-fit overflow-hidden rounded-2xl border bg-card shadow-sm md:sticky md:top-20">

          {/* ENCABEZADO */}
          <div className="border-b bg-muted/20 px-5 py-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
              AgroQuisqueya
            </p>

            <h2 className="mt-1 font-serif text-2xl font-semibold">
              Factura de compra
            </h2>

            <p className="mt-2 text-xs text-muted-foreground">
              Detalle de tus pedidos y productos
            </p>
          </div>

          <div className="p-5">

            {/* PRODUCTOS AGRUPADOS POR PRODUCTOR */}
            {groups.map((group, index) => (
              <section
                key={group.producer.id}
                className={index > 0 ? 'mt-5 border-t pt-5' : ''}
              >
                <div className="mb-4 flex items-center gap-2">
                  <Store className="size-4 text-primary" />

                  <h3 className="text-sm font-semibold">
                    {group.producer.name}
                  </h3>
                </div>

                <div className="space-y-4">
                  {group.lines.map((line) => (
                    <div
                      key={line.product.id}
                      className="flex justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">
                          {line.product.name}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {line.qty} × {formatDOP(line.unitPrice)} / {line.product.unit}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatDOP(line.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            {/* RESUMEN DE IMPORTES AL FINAL */}
            <div className="mt-6 border-t pt-5">
              <h3 className="mb-4 text-sm font-semibold">
                Resumen de importes
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Subtotal de productos
                  </span>

                  <span className="tabular-nums">
                    {formatDOP(subtotal)}
                  </span>
                </div>

                {/* DELIVERY DESGLOSADO POR PRODUCTOR */}
                {groups.map((group) => (
                  <div
                    key={group.producer.id}
                    className="flex justify-between gap-3"
                  >
                    <span className="text-muted-foreground">
                      Delivery · {group.producer.name}
                    </span>

                    <span className="shrink-0 tabular-nums">
                      {group.deliveryFee === 0
                        ? 'Gratis'
                        : formatDOP(group.deliveryFee)}
                    </span>
                  </div>
                ))}

                <div className="flex justify-between border-t pt-3">
                  <span className="text-muted-foreground">
                    Total delivery
                  </span>

                  <span className="font-medium tabular-nums">
                    {delivery === 0 ? 'Gratis' : formatDOP(delivery)}
                  </span>
                </div>

                {savings > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Ahorro al por mayor</span>

                    <span className="font-medium tabular-nums">
                      -{formatDOP(savings)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* TOTAL FINAL */}
            <div className="mt-5 rounded-xl bg-primary/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total a pagar
              </p>

              <p className="mt-1 font-serif text-3xl font-bold tabular-nums">
                {formatDOP(total)}
              </p>
            </div>

            {/* BOTONES */}
            <Link
              href="/checkout"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'mt-5 h-12 w-full text-sm font-semibold shadow-sm',
              )}
            >
              Continuar al pago
            </Link>

            <Link
              href="/"
              className="mt-4 block text-center text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
