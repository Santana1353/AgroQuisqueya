import type { Metadata } from 'next'
import { ProducerOrders } from '@/components/producer/producer-orders'

export const metadata: Metadata = { title: 'Pedidos' }

export default function ProducerOrdersPage() {
  return <ProducerOrders />
}
