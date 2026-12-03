'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/panel/panel-shell'
import { getProducer } from '@/lib/data'
import { CURRENT_PRODUCER_ID } from '@/lib/store'

export function ProducerSettings() {
  const [form, setForm] = useState(getProducer(CURRENT_PRODUCER_ID)!)

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Entrega y finca" description="Configura cómo reciben tus clientes los pedidos." />
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Configuración guardada')
        }}
      >
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Perfil de la finca</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-nombre">Nombre de la finca</Label>
              <Input id="f-nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-owner">Responsable</Label>
              <Input id="f-owner" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="f-bio">Descripción</Label>
              <Textarea id="f-bio" rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="f-delivery">Ofrecer delivery</Label>
              <p className="text-xs text-muted-foreground">Tú coordinas la entrega a la dirección del comprador.</p>
            </div>
            <Switch id="f-delivery" checked={form.offersDelivery} onCheckedChange={(v) => setForm({ ...form, offersDelivery: v })} />
          </div>
          {form.offersDelivery && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-fee">Costo de delivery (RD$)</Label>
              <Input id="f-fee" type="number" min={0} value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })} />
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="f-pickup">Permitir recogida</Label>
              <p className="text-xs text-muted-foreground">El comprador pasa a buscar el pedido a tu finca o punto.</p>
            </div>
            <Switch id="f-pickup" checked={form.offersPickup} onCheckedChange={(v) => setForm({ ...form, offersPickup: v })} />
          </div>
          {form.offersPickup && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-addr">Dirección de recogida</Label>
              <Input id="f-addr" value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} />
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Cuenta para liquidaciones</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-banco">Banco</Label>
              <Input id="f-banco" defaultValue="Banreservas" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-cuenta">Número de cuenta</Label>
              <Input id="f-cuenta" defaultValue="•••• 4821" />
            </div>
          </div>
        </section>

        <Button type="submit" size="lg" className="w-full sm:w-fit" disabled={!form.offersDelivery && !form.offersPickup}>
          Guardar configuración
        </Button>
        {!form.offersDelivery && !form.offersPickup && <p className="text-sm text-destructive">Debes ofrecer al menos un método de entrega.</p>}
      </form>
    </div>
  )
}
