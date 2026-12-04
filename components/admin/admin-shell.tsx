
'use client'

import {
  Banknote,
  LayoutDashboard,
  ShoppingCart,
  Users,
  Package,
} from 'lucide-react'

import { PanelShell } from '@/components/panel/panel-shell'

const nav = [
  {
    href: '/admin',
    label: 'Métricas',
    icon: LayoutDashboard,
  },
  {
    href: '/admin/usuarios',
    label: 'Usuarios',
    icon: Users,
  },
  {
    href: '/admin/productos',
    label: 'Productos',
    icon: Package,
  },
  {
    href: '/admin/pedidos',
    label: 'Transacciones',
    icon: ShoppingCart,
  },
  {
    href: '/admin/liquidaciones',
    label: 'Liquidaciones',
    icon: Banknote,
  },
]

export function AdminShell({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <PanelShell title="Administración" nav={nav}>
      {children}
    </PanelShell>
  )
}
