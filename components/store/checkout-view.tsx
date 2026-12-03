'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Store, Truck } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { OrderSummary } from '@/components/store/order-summary'
import { formatDOP } from '@/lib/data'
import { useApp } from '@/lib/store'
import { useCartGroups } from '@/lib/use-cart-groups'

export function CheckoutView() {
  const router = useRouter()
  const { profile, placeOrders } = useApp()
  const { groups, subtotal, delivery, total, savings, needsAddress } = useCartGroups()
  const [address, setAddress] = useState(profile.address)
  const [processing, setProcessing] = useState(false)
  const [placed, setPlaced] = useState<string[] | null>(null)

  if (placed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
        <CheckCircle2 className="size-14 text-primary" aria-hidden="true" />
        <h1 className="font-serif text-2xl font-semibold">¡Pago confirmado!</h1>
        <p className="text-sm text-muted-foreground">
          Creamos {placed.length} {placed.length === 1 ? 'pedido' : 'pedidos'}: {placed.join(', ')}. Te enviaremos un correo con cada
          actualización.
        </p>
        <Link href="/pedidos" className={buttonVariants({ size: 'lg' })}>
          Ver mis pedidos
        </Link>
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">No hay nada que pagar</h1>
        <Link href="/" className={buttonVariants()}>
          Ir al catálogo
        </Link>
      </div>
    )
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setProcessing(true)
    setTimeout(() => {
      setPlaced(placeOrders(address))
      setProcessing(false)
    }, 1200)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <Link href="/carrito" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Volver al carrito
      </Link>
      <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">Pago</h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Entrega</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {groups.map((g) => (
                <li key={g.producer.id} className="flex items-start gap-3 rounded-lg bg-muted/60 p-3 text-sm">
                  {g.mode === 'delivery' ? (
                    <Truck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  ) : (
                    <Store className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{g.producer.name}</p>
                    <p className="text-muted-foreground">
                      {g.mode === 'delivery' ? `Delivery · ${formatDOP(g.deliveryFee)}` : `Recoger en ${g.producer.pickupAddress}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {needsAddress && (
              <div className="mt-4 flex flex-col gap-2">
                <Label htmlFor="direccion">Dirección de entrega</Label>
                <Textarea id="direccion" required value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
              </div>
            )}
          </section>

          <section className="rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Tarjeta de crédito o débito</h2>
              <CreditCard className="size-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="titular">Nombre en la tarjeta</Label>
                <Input id="titular" required defaultValue={profile.name} autoComplete="cc-name" />
              </div>
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="numero">Número de tarjeta</Label>
                <Input id="numero" required inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" maxLength={19} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="vence">Vencimiento</Label>
                <Input id="vence" required autoComplete="cc-exp" placeholder="MM/AA" maxLength={5} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="cvc">CVC</Label>
                <Input id="cvc" required inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} />
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Pago procesado de forma segura por nuestra pasarela. No guardamos los datos de tu tarjeta.
            </p>
          </section>
        </div>

        <OrderSummary subtotal={subtotal} delivery={delivery} total={total} savings={savings}>
          <Button type="submit" size="lg" className="mt-4 h-11 w-full" disabled={processing}>
            {processing ? 'Procesando pago…' : `Pagar ${formatDOP(total)}`}
          </Button>
        </OrderSummary>
      </form>
    </div>
  )
}
