
import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/admin-shell'
import { RoleGuard } from '@/components/auth/role-guard'

export const metadata: Metadata = {
  title: {
    default: 'Administración',
    template: '%s · Administración',
  },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleGuard allowedRoles={['admin']}>
      <AdminShell>{children}</AdminShell>
    </RoleGuard>
  )
}
