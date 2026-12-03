import type { Metadata } from 'next'
import { AdminSettlements } from '@/components/admin/admin-settlements'

export const metadata: Metadata = { title: 'Liquidaciones' }

export default function AdminSettlementsPage() {
  return <AdminSettlements />
}
