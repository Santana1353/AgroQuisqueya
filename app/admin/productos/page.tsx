
import type { Metadata } from 'next'
import { AdminProducts } from '@/components/admin/admin-products'

export const metadata: Metadata = {
  title: 'Productos',
}

export default function AdminProductsPage() {
  return <AdminProducts />
}
