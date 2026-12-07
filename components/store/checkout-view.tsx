
'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AgroMap, type AgroMapLocation } from '@/components/shared/agro-map'
import type { GeoPoint } from '@/lib/data'
import { toast } from 'sonner'
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Banknote,
  Landmark,
  Info,
  Store,
  Truck,
} from 'lucide-react'

import { Button, buttonVariants } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { OrderSummary } from '@/components/store/order-summary'
import { formatDOP, type PaymentMethod } from '@/lib/data'
import { useApp } from '@/lib/store'
import { useCartGroups } from '@/lib/use-cart-groups'

const paymentOptions = [
  {
    id: 'efectivo',
    name: 'Pago en efectivo',
    description: 'Paga al recibir o recoger tu pedido.',
    icon: Banknote,
  },
  {
    id: 'transferencia',
    name: 'Transferencia bancaria',
    description: 'Transferencia de demostración.',
    icon: Landmark,
  },
  {
    id: 'tarjeta',
    name: 'Tarjeta de crédito o débito',
    description: 'Pago electrónico simulado.',
    icon: CreditCard,
  },
] as const

export function CheckoutView() {
  const {
    profile,
    placeOrders,
    currentUser,
    authReady,
  } = useApp()

  const {
    groups,
    subtotal,
    delivery,
    total,
    savings,
    needsAddress,
  } = useCartGroups()

  const [address, setAddress] = useState<string | null>(null)
  const [destinationLocation, setDestinationLocation] =
    useState<GeoPoint | undefined>(undefined)

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod | null>(null)

  const [processing, setProcessing] = useState(false)

  const [placed, setPlaced] =
    useState<string[] | null>(null)

  const deliveryAddress = address ?? profile.address

  if (!authReady) {
    return (
      <div className="px-4 py-20 text-center">
        <p className="text-muted-foreground">
          Verificando sesión...
        </p>
      </div>
    )
  }

  if (
    !currentUser ||
    !currentUser.active ||
    currentUser.role !== 'comprador'
  ) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">
          Inicia sesión para continuar
        </h1>

        <p className="text-sm text-muted-foreground">
          Debes iniciar sesión como comprador para realizar un pedido.
        </p>

        <Link href="/login" className={buttonVariants()}>
          Iniciar sesión
        </Link>
      </div>
    )
  }

  if (placed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
        <CheckCircle2
          className="size-14 text-primary"
          aria-hidden="true"
        />

        <h1 className="font-serif text-2xl font-semibold">
          ¡Pedido realizado correctamente!
        </h1>

        <p className="text-sm text-muted-foreground">
          Creamos {placed.length}{' '}
          {placed.length === 1 ? 'pedido' : 'pedidos'}:
          {' '}{placed.join(', ')}.
        </p>

        <p className="text-sm text-muted-foreground">
          Tu pedido está pendiente de confirmación por parte del productor.
        </p>

        <div className="rounded-lg bg-muted p-3 text-sm">
          {paymentMethod === 'efectivo'
            ? 'El pago en efectivo queda pendiente hasta recibir o recoger tu pedido.'
            : 'Pago de demostración registrado. No se realizó ningún cobro real.'}
        </div>

        <Link
          href="/pedidos"
          className={buttonVariants({ size: 'lg' })}
        >
          Ver mis pedidos
        </Link>
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">
          No hay nada que pagar
        </h1>

        <Link href="/" className={buttonVariants()}>
          Ir al catálogo
        </Link>
      </div>
    )
  }

  function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    if (processing) return

    if (!paymentMethod) {
      toast.error('Selecciona un método de pago.')
      return
    }

    if (needsAddress && !deliveryAddress.trim()) {
      toast.error('Introduce la dirección de entrega.')
      return
    }

    if (needsAddress && !destinationLocation) {
      toast.error('Selecciona tu ubicación de entrega en el mapa.')
      return
    }

    setProcessing(true)

    try {
      const created = placeOrders(
        deliveryAddress.trim(),
        paymentMethod,
        destinationLocation
      )

      if (created.length === 0) {
        toast.error(
          'No se pudo crear el pedido. Verifica el inventario, los productores y los métodos de entrega.'
        )
        return
      }

      setPlaced(created)

      toast.success('Pedido realizado correctamente.')
    } catch {
      toast.error('Ocurrió un error al realizar el pedido.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">

      <Link
        href="/carrito"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Volver al carrito
      </Link>

      <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
        Pago
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]"
      >
        <div className="flex flex-col gap-4">

          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Entrega</h2>

            <ul className="mt-3 flex flex-col gap-2">
              {groups.map((g) => (
                <li
                  key={g.producer.id}
                  className="flex items-start gap-3 rounded-lg bg-muted/60 p-3 text-sm"
                >
                  {g.mode === 'delivery' ? (
                    <Truck
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <Store
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex-1">
                    <p className="font-medium">
                      {g.producer.name}
                    </p>

                    <p className="text-muted-foreground">
                      {g.mode === 'delivery'
                        ? `Delivery · ${formatDOP(g.deliveryFee)}`
                        : `Recoger en ${g.producer.pickupAddress}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {needsAddress && (
              <div className="mt-4 flex flex-col gap-2">
                <Label htmlFor="direccion">
                  Dirección de entrega
                </Label>

                <Textarea
                  id="direccion"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  placeholder="Introduce tu dirección de entrega"
                />

                <div className="mt-3">
                  <p className="mb-2 text-sm font-medium">
                    Ubicación exacta de entrega
                  </p>
                  <p className="mb-3 text-xs text-muted-foreground">
                    Haz clic en el mapa para marcar dónde deseas recibir el pedido.
                  </p>
                  <AgroMap
                    locations={groups
                      .filter((group) => group.producer.location)
                      .map((group): AgroMapLocation => ({
                        id: group.producer.id,
                        name: group.producer.name,
                        description: 'Ubicación de la finca',
                        latitude: group.producer.location!.latitude,
                        longitude: group.producer.location!.longitude,
                        type: 'productor',
                      }))}
                    height="360px"
                    zoom={8}
                    selectable
                    selectedLocation={destinationLocation}
                    onLocationSelect={setDestinationLocation}
                  />
                  {destinationLocation && (
                    <p className="mt-2 text-xs text-green-700">
                      Ubicación seleccionada: {destinationLocation.latitude.toFixed(5)}, {destinationLocation.longitude.toFixed(5)}
                    </p>
                  )}
                  {groups.some((group) => !group.producer.location) && (
                    <p className="mt-2 text-xs text-amber-700">
                      Algunos productores todavía no tienen coordenadas guardadas de su finca.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border bg-card p-4">

            <div className="flex items-center gap-2">
              <CreditCard
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />

              <h2 className="font-semibold">
                Método de pago
              </h2>
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              Selecciona cómo deseas pagar tu pedido.
            </p>

            <fieldset className="mt-4 flex flex-col gap-3">
              <legend className="sr-only">
                Seleccionar método de pago
              </legend>

              {paymentOptions.map((option) => {
                const Icon = option.icon

                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === option.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={paymentMethod === option.id}
                      onChange={() => setPaymentMethod(option.id)}
                      className="size-4 accent-primary"
                      required
                    />

                    <Icon
                      className="size-6 shrink-0 text-primary"
                      aria-hidden="true"
                    />

                    <div className="flex-1">
                      <p className="font-medium">
                        {option.name}
                      </p>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </label>
                )
              })}
            </fieldset>

            {paymentMethod && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-muted/60 p-3 text-sm">
                <Info
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />

                <p>
                  {paymentMethod === 'efectivo'
                    ? 'El pago quedará pendiente hasta que el productor confirme su recepción.'
                    : 'Este pago es simulado. No se realizará ningún cobro real ni se solicitarán datos bancarios.'}
                </p>
              </div>
            )}
          </section>
        </div>

        <OrderSummary
          subtotal={subtotal}
          delivery={delivery}
          total={total}
          savings={savings}
          groups={groups}
        >
          <Button
            type="submit"
            size="lg"
            className="mt-4 h-11 w-full"
            disabled={processing || !paymentMethod || (needsAddress && !destinationLocation)}
          >
            {processing
              ? 'Procesando pedido...'
              : paymentMethod === 'efectivo'
                ? 'Confirmar pedido'
                : paymentMethod
                  ? `Simular pago de ${formatDOP(total)}`
                  : 'Selecciona un método de pago'}
          </Button>
        </OrderSummary>
      </form>
    </div>
  )
}