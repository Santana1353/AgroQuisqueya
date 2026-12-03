'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Package, ShoppingCart, User } from 'lucide-react'
import { Logo } from '@/components/shared/logo'
import { AccountMenu } from '@/components/shared/account-menu'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Catálogo', icon: Home },
  { href: '/pedidos', label: 'Pedidos', icon: Package },
  { href: '/carrito', label: 'Carrito', icon: ShoppingCart },
  { href: '/perfil', label: 'Perfil', icon: User },
]

function useCartCount() {
  const { cart } = useApp()
  return cart.length
}

export function SiteHeader() {
  const pathname = usePathname()
  const count = useCartCount()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {links.slice(0, 2).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                pathname === link.href && 'bg-secondary text-secondary-foreground',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/carrito"
            className="relative hidden size-10 items-center justify-center rounded-full hover:bg-muted md:flex"
            aria-label={`Carrito, ${count} productos`}
          >
            <ShoppingCart className="size-5" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-highlight text-[10px] font-bold text-highlight-foreground">
                {count}
              </span>
            )}
          </Link>
          <AccountMenu />
        </div>
      </div>
    </header>
  )
}

export function MobileTabBar() {
  const pathname = usePathname()
  const count = useCartCount()

  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground',
                  active && 'text-primary',
                )}
              >
                <span className="relative">
                  <link.icon className="size-5" aria-hidden="true" />
                  {link.href === '/carrito' && count > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex size-4 items-center justify-center rounded-full bg-highlight text-[9px] font-bold text-highlight-foreground">
                      {count}
                    </span>
                  )}
                </span>
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
