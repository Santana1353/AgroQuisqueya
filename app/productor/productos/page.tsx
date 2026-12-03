import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ProducerProducts } from '@/components/producer/producer-products'

export const metadata: Metadata = { title: 'Productos' }

export default function ProducerProductsPage() {
  return (
    <Suspense>
      <ProducerProducts />
    </Suspense>
  )
}
