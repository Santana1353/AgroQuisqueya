import type { Metadata } from 'next'
import { OrdersView } from '@/components/store/orders-view'

export const metadata: Metadata = { title: 'Mis pedidos' }

export default function OrdersPage() {
  return <OrdersView />
}
