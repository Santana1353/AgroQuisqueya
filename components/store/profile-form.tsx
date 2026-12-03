'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Building2, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { provinces, type BuyerType } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ProfileForm() {
  const { profile, updateProfile } = useApp()
  const [form, setForm] = useState(profile)

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 md:py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Mi perfil</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tus datos se usan para coordinar entregas con los productores.</p>

      <form
        className="mt-6 flex flex-col gap-5 rounded-xl border bg-card p-4 md:p-6"
        onSubmit={(e) => {
          e.preventDefault()
          updateProfile(form)
          toast.success('Perfil actualizado')
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Tipo de comprador</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'individual', label: 'Individual', hint: 'Compras para tu hogar', icon: User },
                { value: 'comercial', label: 'Comercial', hint: 'Restaurante, colmado, súper', icon: Building2 },
              ] as const
            ).map((opt) => (
              <label
                key={opt.value}
                className={cn(
                  'flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                  form.buyerType === opt.value && 'border-primary bg-secondary',
                )}
              >
                <input
                  type="radio"
                  name="buyerType"
                  className="sr-only"
                  checked={form.buyerType === opt.value}
                  onChange={() => setForm({ ...form, buyerType: opt.value as BuyerType })}
                />
                <opt.icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-medium">{opt.label}</span>
                  <span className="block text-xs text-muted-foreground">{opt.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="nombre">{form.buyerType === 'comercial' ? 'Nombre del negocio' : 'Nombre completo'}</Label>
            <Input id="nombre" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="correo">Correo electrónico</Label>
            <Input id="correo" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input id="telefono" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="provincia">Provincia</Label>
            <Select value={form.province} onValueChange={(v) => v && setForm({ ...form, province: v })}>
              <SelectTrigger id="provincia" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provinces.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="direccion-perfil">Dirección de entrega principal</Label>
            <Textarea id="direccion-perfil" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full sm:w-fit">
          Guardar cambios
        </Button>
      </form>
    </div>
  )
}
