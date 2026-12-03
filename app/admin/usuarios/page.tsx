import type { Metadata } from 'next'
import { AdminUsers } from '@/components/admin/admin-users'

export const metadata: Metadata = { title: 'Usuarios' }

export default function AdminUsersPage() {
  return <AdminUsers />
}
