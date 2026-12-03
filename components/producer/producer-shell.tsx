'use client'

import { LayoutDashboard, Package, Settings, ShoppingCart } from 'lucide-react'
import { PanelShell } from '@/components/panel/panel-shell'

const nav = [
  { href: '/productor', label: 'Resumen', icon: LayoutDashboard },
  { href: '/productor/productos', label: 'Productos', icon: Package },
  { href: '/productor/pedidos', label: 'Pedidos', icon: ShoppingCart },
  { href: '/productor/ajustes', label: 'Entrega y finca', icon: Settings },
]

export function ProducerShell({ children }: { children: React.ReactNode }) {
  return (
    <PanelShell title="Productor" nav={nav}>
      {children}
    </PanelShell>
  )
}
