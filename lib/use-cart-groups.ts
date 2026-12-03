'use client'

import { useMemo } from 'react'
import { getProducer, getUnitPrice, type Fulfillment, type Producer, type Product } from '@/lib/data'
import { useApp } from '@/lib/store'

export type CartLine = { product: Product; qty: number; unitPrice: number; lineTotal: number }
export type CartGroup = {
  producer: Producer
  lines: CartLine[]
  mode: Fulfillment
  subtotal: number
  deliveryFee: number
}

export function useCartGroups() {
  const { cart, products, fulfillment } = useApp()

  return useMemo(() => {
    const map = new Map<string, CartLine[]>()
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId)
      if (!product) continue
      const unitPrice = getUnitPrice(product, item.qty)
      map.set(product.producerId, [
        ...(map.get(product.producerId) ?? []),
        { product, qty: item.qty, unitPrice, lineTotal: unitPrice * item.qty },
      ])
    }

    const groups: CartGroup[] = []
    for (const [producerId, lines] of map) {
      const producer = getProducer(producerId)
      if (!producer) continue
      const mode: Fulfillment = fulfillment[producerId] ?? (producer.offersDelivery ? 'delivery' : 'pickup')
      groups.push({
        producer,
        lines,
        mode,
        subtotal: lines.reduce((s, l) => s + l.lineTotal, 0),
        deliveryFee: mode === 'delivery' ? producer.deliveryFee : 0,
      })
    }

    const subtotal = groups.reduce((s, g) => s + g.subtotal, 0)
    const delivery = groups.reduce((s, g) => s + g.deliveryFee, 0)
    const savings = groups.reduce(
      (s, g) => s + g.lines.reduce((ls, l) => ls + (l.product.price - l.unitPrice) * l.qty, 0),
      0,
    )
    const needsAddress = groups.some((g) => g.mode === 'delivery')

    return { groups, subtotal, delivery, total: subtotal + delivery, savings, needsAddress }
  }, [cart, products, fulfillment])
}
