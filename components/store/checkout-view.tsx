'use client'

import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, CreditCard, Info, Store, Truck } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { OrderSummary } from '@/components/store/order-summary'
import { formatDOP } from '@/lib/data'
import { useApp } from '@/lib/store'
import { useCartGroups } from '@/lib/use-cart-groups'

export function CheckoutView() {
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
      const created = placeOrders(address)
      if (created.length === 0) {
        toast.error('No se pudo crear el pedido. Verifica que los productos sigan activos y tengan inventario suficiente.')
      } else {
        setPlaced(created)
      }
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
            <div className="flex items-center gap-2">
              <CreditCard className="size-5 text-muted-foreground" aria-hidden="true" />
              <h2 className="font-semibold">Método de pago</h2>
            </div>
            <div className="mt-3 rounded-lg border border-dashed bg-muted/40 p-4">
              <p className="font-medium">Pago de demostración</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Esta versión registra la compra como pagada para probar el flujo. Todavía no está conectada a una pasarela bancaria y no debes introducir datos reales de tarjetas.
              </p>
              <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                En la versión final se integrará una pasarela de pago segura. Los datos de tarjetas no se almacenarán en AgroQuisqueya.
              </p>
            </div>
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
