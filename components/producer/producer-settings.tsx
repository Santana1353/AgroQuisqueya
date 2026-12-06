
'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { MapPin } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import { PageHeader } from '@/components/panel/panel-shell'
import { AgroMap } from '@/components/shared/agro-map'

import {
  getProducer,
  type Producer,
  type GeoPoint,
} from '@/lib/data'

import { useApp } from '@/lib/store'
import type { DemoUser } from '@/lib/auth'

const STORAGE_KEY = 'agroquisqueya-producers-v1'

function getInitialProducer(user: DemoUser): Producer {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const list: Producer[] = JSON.parse(saved)

      if (Array.isArray(list)) {
        const existing = list.find(
          (p) => p.id === user.id
        )

        if (existing) return existing
      }
    }
  } catch {
    // Utilizar los datos iniciales.
  }

  const original = getProducer(user.id)

  if (original) return original

  return {
    id: user.id,
    name: user.name,
    owner: user.name,
    province: user.province,
    town: '',
    rating: 0,
    sales: 0,
    joined: user.joined,
    offersDelivery: false,
    deliveryFee: 0,
    offersPickup: true,
    pickupAddress: user.address,
    bio: '',
  }
}

export function ProducerSettings() {
  const { currentUser, authReady } = useApp()

  if (
    !authReady ||
    !currentUser ||
    currentUser.role !== 'productor'
  ) {
    return null
  }

  return (
    <SettingsForm
      key={currentUser.id}
      user={currentUser}
    />
  )
}

function SettingsForm({ user }: { user: DemoUser }) {
  const [form, setForm] = useState<Producer>(
    () => getInitialProducer(user)
  )

  const [selectedLocation, setSelectedLocation] =
    useState<GeoPoint | undefined>(form.location)

  function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    if (!form.name.trim() || !form.owner.trim()) {
      toast.error('Completa los datos de la finca.')
      return
    }

    if (!form.offersDelivery && !form.offersPickup) {
      toast.error('Selecciona un método de entrega.')
      return
    }

    if (
      form.offersDelivery &&
      (
        !Number.isFinite(form.deliveryFee) ||
        form.deliveryFee < 0
      )
    ) {
      toast.error('El costo de delivery no es válido.')
      return
    }

    if (
      form.offersPickup &&
      !form.pickupAddress.trim()
    ) {
      toast.error('Escribe una dirección de recogida.')
      return
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []

      const list: Producer[] =
        Array.isArray(parsed) ? parsed : []

      const updated: Producer = {
        ...form,
        id: user.id,
        name: form.name.trim(),
        owner: form.owner.trim(),
        deliveryFee: form.offersDelivery
          ? form.deliveryFee
          : 0,
        location: selectedLocation,
      }

      const updatedList = [
        ...list.filter((p) => p.id !== user.id),
        updated,
      ]

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedList)
      )

      setForm(updated)

      toast.success(
        'Configuración guardada correctamente.'
      )
    } catch {
      toast.error(
        'No se pudo guardar la configuración.'
      )
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Entrega y finca"
        description="Configura tu finca y cómo reciben tus clientes los pedidos."
      />

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit}
      >
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">
            Perfil de la finca
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-nombre">
                Nombre de la finca
              </Label>

              <Input
                id="f-nombre"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="f-owner">
                Responsable
              </Label>

              <Input
                id="f-owner"
                required
                value={form.owner}
                onChange={(e) =>
                  setForm({
                    ...form,
                    owner: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="f-provincia">
                Provincia
              </Label>

              <Input
                id="f-provincia"
                required
                value={form.province}
                onChange={(e) =>
                  setForm({
                    ...form,
                    province: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="f-town">
                Municipio
              </Label>

              <Input
                id="f-town"
                value={form.town}
                onChange={(e) =>
                  setForm({
                    ...form,
                    town: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="f-bio">
                Descripción
              </Label>

              <Textarea
                id="f-bio"
                rows={2}
                value={form.bio}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bio: e.target.value,
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* UBICACIÓN DE LA FINCA */}

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2">
            <MapPin className="size-5 text-primary" />

            <div>
              <h2 className="font-semibold">
                Ubicación de la finca
              </h2>

              <p className="text-sm text-muted-foreground">
                Selecciona en el mapa dónde se encuentra tu finca.
              </p>
            </div>
          </div>

          <AgroMap
            locations={[]}
            height="380px"
            zoom={8}
            selectable
            selectedLocation={selectedLocation}
            onLocationSelect={(location) => {
              setSelectedLocation(location)

              setForm((previous) => ({
                ...previous,
                location,
              }))

              toast.success('Ubicación seleccionada.')
            }}
          />

          {selectedLocation ? (
            <div className="rounded-lg border bg-muted/40 p-3">
              <p className="text-sm font-medium">
                Coordenadas seleccionadas
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                Latitud: {selectedLocation.latitude.toFixed(6)}
              </p>

              <p className="text-sm text-muted-foreground">
                Longitud: {selectedLocation.longitude.toFixed(6)}
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setSelectedLocation(undefined)

                  setForm((previous) => ({
                    ...previous,
                    location: undefined,
                  }))
                }}
              >
                Quitar ubicación
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Todavía no has seleccionado la ubicación de tu finca.
            </p>
          )}
        </section>

        {/* DELIVERY */}

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="f-delivery">
                Ofrecer delivery
              </Label>

              <p className="text-xs text-muted-foreground">
                Coordina la entrega al comprador.
              </p>
            </div>

            <Switch
              id="f-delivery"
              checked={form.offersDelivery}
              onCheckedChange={(v) =>
                setForm({
                  ...form,
                  offersDelivery: v,
                })
              }
            />
          </div>

          {form.offersDelivery && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-fee">
                Costo de delivery (RD$)
              </Label>

              <Input
                id="f-fee"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryFee: Number(e.target.value),
                  })
                }
              />
            </div>
          )}
        </section>

        {/* RECOGIDA */}

        <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="f-pickup">
                Permitir recogida
              </Label>

              <p className="text-xs text-muted-foreground">
                El comprador recoge el pedido en tu finca.
              </p>
            </div>

            <Switch
              id="f-pickup"
              checked={form.offersPickup}
              onCheckedChange={(v) =>
                setForm({
                  ...form,
                  offersPickup: v,
                })
              }
            />
          </div>

          {form.offersPickup && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-addr">
                Dirección de recogida
              </Label>

              <Input
                id="f-addr"
                required
                value={form.pickupAddress}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pickupAddress: e.target.value,
                  })
                }
              />
            </div>
          )}
        </section>

        {/* LIQUIDACIONES */}

        <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">
            Cuenta para liquidaciones
          </h2>

          <p className="text-sm text-muted-foreground">
            Las liquidaciones de este proyecto son simuladas.
            No se requieren datos bancarios reales.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="f-banco">
                Banco
              </Label>

              <Input
                id="f-banco"
                value="Banco de demostración"
                readOnly
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="f-cuenta">
                Número de cuenta
              </Label>

              <Input
                id="f-cuenta"
                value="Cuenta simulada"
                readOnly
              />
            </div>
          </div>
        </section>

        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-fit"
          disabled={
            !form.offersDelivery &&
            !form.offersPickup
          }
        >
          Guardar configuración
        </Button>

        {!form.offersDelivery && !form.offersPickup && (
          <p className="text-sm text-destructive">
            Debes ofrecer al menos un método de entrega.
          </p>
        )}
      </form>
    </div>
  )
}
