
'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { categories, type Product } from '@/lib/data'

const units = [
  'lb',
  'unidad',
  'saco',
  'caja',
  'racimo',
  'docena',
]

function emptyProduct(producerId: string): Product {
  return {
    id: '',
    name: '',
    categoryId: 'vegetales',
    producerId,
    image: '/placeholder.svg',
    unit: 'lb',
    price: 0,
    wholesale: null,
    stock: 0,
    description: '',
    harvest: new Date().toISOString().slice(0, 10),
    active: true,
  }
}

export function ProductFormDialog({
  open,
  product,
  producerId,
  onOpenChange,
  onSave,
}: {
  open: boolean
  product: Product | null
  producerId: string
  onOpenChange: (open: boolean) => void
  onSave: (product: Product) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        {open && (
          <ProductForm
            key={`${producerId}-${product?.id ?? 'nuevo'}`}
            initial={product ?? emptyProduct(producerId)}
            isNew={!product}
            producerId={producerId}
            onCancel={() => onOpenChange(false)}
            onSave={onSave}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ProductForm({
  initial,
  isNew,
  producerId,
  onCancel,
  onSave,
}: {
  initial: Product
  isNew: boolean
  producerId: string
  onCancel: () => void
  onSave: (p: Product) => void
}) {
  const [form, setForm] = useState(initial)

  const [hasWholesale, setHasWholesale] =
    useState(Boolean(initial.wholesale))

  const [wholesale, setWholesale] = useState(
    initial.wholesale ?? { minQty: 50, price: 0 }
  )

  const [processingImage, setProcessingImage] =
    useState(false)

  async function handleImage(file?: File) {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Selecciona una imagen válida.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen no debe superar los 5 MB.')
      return
    }

    setProcessingImage(true)

    const url = URL.createObjectURL(file)

    try {
      const image = new window.Image()
      image.src = url

      await image.decode()

      const scale = Math.min(
        1,
        600 / Math.max(image.width, image.height)
      )

      const canvas = document.createElement('canvas')

      canvas.width = Math.max(
        1,
        Math.round(image.width * scale)
      )

      canvas.height = Math.max(
        1,
        Math.round(image.height * scale)
      )

      const context = canvas.getContext('2d')

      if (!context) {
        throw new Error('No se pudo procesar la imagen.')
      }

      context.fillStyle = '#ffffff'

      context.fillRect(
        0, 0, canvas.width, canvas.height
      )

      context.drawImage(
        image, 0, 0, canvas.width, canvas.height
      )

      const compressed = canvas.toDataURL(
        'image/jpeg',
        0.7
      )

      setForm((previous) => ({
        ...previous,
        image: compressed,
      }))

      toast.success('Imagen agregada correctamente.')
    } catch {
      toast.error('No se pudo cargar la imagen.')
    } finally {
      URL.revokeObjectURL(url)
      setProcessingImage(false)
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (processingImage) return

    if (!form.name.trim()) {
      toast.error('Escribe el nombre del producto.')
      return
    }

    if (!Number.isFinite(form.price) || form.price <= 0) {
      toast.error('El precio debe ser mayor que cero.')
      return
    }

    if (!Number.isFinite(form.stock) || form.stock < 0) {
      toast.error('El inventario no puede ser negativo.')
      return
    }

    if (
      hasWholesale &&
      (
        !Number.isFinite(wholesale.minQty) ||
        wholesale.minQty < 2 ||
        !Number.isFinite(wholesale.price) ||
        wholesale.price <= 0 ||
        wholesale.price > form.price
      )
    ) {
      toast.error('Revisa los datos de venta al por mayor.')
      return
    }

    if (form.producerId !== producerId) {
      toast.error('Este producto pertenece a otra cuenta.')
      return
    }

    onSave({
      ...form,
      name: form.name.trim(),
      id: form.id || crypto.randomUUID(),
      producerId,
      wholesale: hasWholesale ? wholesale : null,
    })
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit}
    >
      <DialogHeader>
        <DialogTitle>
          {isNew ? 'Publicar producto' : 'Editar producto'}
        </DialogTitle>

        <DialogDescription>
          Registra el producto, precio, inventario y fotografía.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="p-nombre">Nombre</Label>

          <Input
            id="p-nombre"
            required
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            placeholder="Ej. Tomate Bugalú"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-cat">Categoría</Label>

          <Select
            value={form.categoryId}
            onValueChange={(v) =>
              v && setForm({ ...form, categoryId: v })
            }
          >
            <SelectTrigger id="p-cat" className="w-full">
              <SelectValue>
                {categories.find(
                  (c) => c.id === form.categoryId
                )?.name}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-unidad">Unidad de venta</Label>

          <Select
            value={form.unit}
            onValueChange={(v) =>
              v && setForm({ ...form, unit: v })
            }
          >
            <SelectTrigger id="p-unidad" className="w-full">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {units.map((u) => (
                <SelectItem key={u} value={u}>
                  {u}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-precio">
            Precio al detalle (RD$)
          </Label>

          <Input
            id="p-precio"
            type="number"
            min={1}
            step="0.01"
            required
            value={form.price || ''}
            onChange={(e) =>
              setForm({
                ...form,
                price: Number(e.target.value),
              })
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-stock">
            Inventario disponible
          </Label>

          <Input
            id="p-stock"
            type="number"
            min={0}
            required
            value={form.stock}
            onChange={(e) =>
              setForm({
                ...form,
                stock: Number(e.target.value),
              })
            }
          />
        </div>

        <div className="rounded-lg border p-3 sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="p-mayor">
              Precio al por mayor
            </Label>

            <Switch
              id="p-mayor"
              checked={hasWholesale}
              onCheckedChange={setHasWholesale}
            />
          </div>

          {hasWholesale && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-min">
                  Cantidad mínima
                </Label>

                <Input
                  id="p-min"
                  type="number"
                  min={2}
                  required
                  value={wholesale.minQty}
                  onChange={(e) =>
                    setWholesale({
                      ...wholesale,
                      minQty: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="p-pmayor">
                  Precio (RD$)
                </Label>

                <Input
                  id="p-pmayor"
                  type="number"
                  min={1}
                  max={form.price || undefined}
                  step="0.01"
                  required
                  value={wholesale.price || ''}
                  onChange={(e) =>
                    setWholesale({
                      ...wholesale,
                      price: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-cosecha">
            Fecha de cosecha
          </Label>

          <Input
            id="p-cosecha"
            type="date"
            value={form.harvest}
            onChange={(e) =>
              setForm({ ...form, harvest: e.target.value })
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-foto">Foto</Label>

          <Input
            id="p-foto"
            type="file"
            accept="image/*"
            disabled={processingImage}
            onChange={(e) =>
              handleImage(e.target.files?.[0])
            }
          />

          <p className="text-xs text-muted-foreground">
            Tamaño máximo: 5 MB.
          </p>
        </div>

        {form.image &&
          form.image !== '/placeholder.svg' && (
            <div className="flex flex-col gap-2 sm:col-span-2">
              <img
                src={form.image}
                alt="Vista previa del producto"
                className="h-36 w-full rounded-lg object-contain"
              />

              <Button
                type="button"
                variant="outline"
                disabled={processingImage}
                onClick={() =>
                  setForm({
                    ...form,
                    image: '/placeholder.svg',
                  })
                }
              >
                Quitar fotografía
              </Button>
            </div>
          )}

        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="p-desc">Descripción</Label>

          <Textarea
            id="p-desc"
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />
        </div>

        <div className="flex items-center justify-between gap-3 sm:col-span-2">
          <Label htmlFor="p-activo">
            Visible en el catálogo
          </Label>

          <Switch
            id="p-activo"
            checked={form.active}
            onCheckedChange={(v) =>
              setForm({ ...form, active: v })
            }
          />
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Cancelar
        </Button>

        <Button type="submit" disabled={processingImage}>
          {processingImage
            ? 'Procesando imagen...'
            : isNew
              ? 'Publicar'
              : 'Guardar'}
        </Button>
      </DialogFooter>
    </form>
  )
}
