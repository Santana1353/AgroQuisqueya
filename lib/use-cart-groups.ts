
'use client'

import {
  getProducer,
  getUnitPrice,
  type Fulfillment,
  type Producer,
  type Product,
} from '@/lib/data'

import { useApp } from '@/lib/store'

export type CartLine = {
  product: Product
  qty: number
  unitPrice: number
  lineTotal: number
}

export type CartGroup = {
  producer: Producer
  lines: CartLine[]
  mode: Fulfillment
  subtotal: number
  deliveryFee: number
}

export function useCartGroups() {
  const { cart, products, fulfillment } = useApp()

  const map = new Map<string, CartLine[]>()

  for (const item of cart) {
    const product = products.find(
      (p) => p.id === item.productId
    )

    if (!product) continue

    const unitPrice = getUnitPrice(
      product,
      item.qty
    )

    map.set(product.producerId, [
      ...(map.get(product.producerId) ?? []),
      {
        product,
        qty: item.qty,
        unitPrice,
        lineTotal: unitPrice * item.qty,
      },
    ])
  }

  const groups: CartGroup[] = []

  for (const [producerId, lines] of map) {
    const producer = getProducer(producerId)

    if (!producer) continue

    const selectedMode = fulfillment[producerId]

    let mode: Fulfillment

    if (
      selectedMode === 'delivery' &&
      producer.offersDelivery
    ) {
      mode = 'delivery'
    } else if (
      selectedMode === 'pickup' &&
      producer.offersPickup
    ) {
      mode = 'pickup'
    } else {
      mode = producer.offersDelivery
        ? 'delivery'
        : 'pickup'
    }

    groups.push({
      producer,
      lines,
      mode,
      subtotal: lines.reduce(
        (sum, line) => sum + line.lineTotal,
        0
      ),
      deliveryFee:
        mode === 'delivery'
          ? producer.deliveryFee
          : 0,
    })
  }

  const subtotal = groups.reduce(
    (sum, group) => sum + group.subtotal,
    0
  )

  const delivery = groups.reduce(
    (sum, group) => sum + group.deliveryFee,
    0
  )

  const savings = groups.reduce(
    (sum, group) =>
      sum +
      group.lines.reduce(
        (lineSum, line) =>
          lineSum +
          (line.product.price - line.unitPrice) *
            line.qty,
        0
      ),
    0
  )

  const needsAddress = groups.some(
    (group) => group.mode === 'delivery'
  )

  return {
    groups,
    subtotal,
    delivery,
    total: subtotal + delivery,
    savings,
    needsAddress,
  }
}
