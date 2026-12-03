'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { LucideIcon } from 'lucide-react'
import { Logo } from '@/components/shared/logo'
import { AccountMenu } from '@/components/shared/account-menu'
import { cn } from '@/lib/utils'

export type PanelNavItem = { href: string; label: string; icon: LucideIcon }

export function PanelShell({
  title,
  nav,
  children,
}: {
  title: string
  nav: PanelNavItem[]
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isActive = (href: string) => (href === nav[0].href ? pathname === href : pathname.startsWith(href))

  return (
    <div className="flex min-h-dvh flex-col bg-background md:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center px-5">
          <Logo inverted />
        </div>
        <p className="px-5 pb-2 text-xs font-medium tracking-wide text-sidebar-foreground/60 uppercase">{title}</p>
        <nav aria-label={title} className="flex flex-1 flex-col gap-1 px-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent',
                isActive(item.href) && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
              )}
            >
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <AccountMenu align="start" inverted />
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo />
          <AccountMenu />
        </div>
        <nav aria-label={title} className="flex gap-1 overflow-x-auto px-3 pb-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs',
                isActive(item.href) ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
              )}
            >
              <item.icon className="size-3.5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  )
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
