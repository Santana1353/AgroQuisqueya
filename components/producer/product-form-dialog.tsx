'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { categories, type Product } from '@/lib/data'
import { CURRENT_PRODUCER_ID } from '@/lib/store'

const units = ['lb', 'unidad', 'saco', 'caja', 'racimo', 'docena']

function emptyProduct(): Product {
  return {
    id: '',
    name: '',
    categoryId: 'vegetales',
    producerId: CURRENT_PRODUCER_ID,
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
  onOpenChange,
  onSave,
}: {
  open: boolean
  product: Product | null
  onOpenChange: (open: boolean) => void
  onSave: (product: Product) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        {open && <ProductForm key={product?.id ?? 'nuevo'} initial={product ?? emptyProduct()} isNew={!product} onCancel={() => onOpenChange(false)} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  )
}

function ProductForm({ initial, isNew, onCancel, onSave }: { initial: Product; isNew: boolean; onCancel: () => void; onSave: (p: Product) => void }) {
  const [form, setForm] = useState(initial)
  const [hasWholesale, setHasWholesale] = useState(Boolean(initial.wholesale))
  const [wholesale, setWholesale] = useState(initial.wholesale ?? { minQty: 50, price: 0 })

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({
          ...form,
          id: form.id || form.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-') + '-' + Date.now().toString(36),
          wholesale: hasWholesale ? wholesale : null,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>{isNew ? 'Publicar producto' : 'Editar producto'}</DialogTitle>
        <DialogDescription>Define precio al detalle y, si quieres, un precio especial por volumen.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="p-nombre">Nombre</Label>
          <Input id="p-nombre" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej. Tomate Bugalú" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-cat">Categoría</Label>
          <Select value={form.categoryId} onValueChange={(v) => v && setForm({ ...form, categoryId: v })}>
            <SelectTrigger id="p-cat" className="w-full">
              <SelectValue>{categories.find((c) => c.id === form.categoryId)?.name}</SelectValue>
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
          <Select value={form.unit} onValueChange={(v) => v && setForm({ ...form, unit: v })}>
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
          <Label htmlFor="p-precio">Precio al detalle (RD$)</Label>
          <Input id="p-precio" type="number" min={1} step="0.01" required value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-stock">Inventario disponible</Label>
          <Input id="p-stock" type="number" min={0} required value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
        </div>

        <div className="rounded-lg border p-3 sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="p-mayor">Precio al por mayor</Label>
            <Switch id="p-mayor" checked={hasWholesale} onCheckedChange={setHasWholesale} />
          </div>
          {hasWholesale && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-min">Cantidad mínima</Label>
                <Input id="p-min" type="number" min={2} required value={wholesale.minQty} onChange={(e) => setWholesale({ ...wholesale, minQty: Number(e.target.value) })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-pmayor">Precio (RD$)</Label>
                <Input
                  id="p-pmayor"
                  type="number"
                  min={1}
                  max={form.price || undefined}
                  step="0.01"
                  required
                  value={wholesale.price || ''}
                  onChange={(e) => setWholesale({ ...wholesale, price: Number(e.target.value) })}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-cosecha">Fecha de cosecha</Label>
          <Input id="p-cosecha" type="date" value={form.harvest} onChange={(e) => setForm({ ...form, harvest: e.target.value })} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-foto">Foto</Label>
          <Input id="p-foto" type="file" accept="image/*" />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="p-desc">Descripción</Label>
          <Textarea id="p-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="flex items-center justify-between gap-3 sm:col-span-2">
          <Label htmlFor="p-activo">Visible en el catálogo</Label>
          <Switch id="p-activo" checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{isNew ? 'Publicar' : 'Guardar'}</Button>
      </DialogFooter>
    </form>
  )
}
