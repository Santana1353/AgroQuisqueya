
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import {
  LogIn,
  LogOut,
  Package,
  ShieldCheck,
  Tractor,
  User,
  ShoppingBasket,
  Settings,
} from 'lucide-react'

import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'

import { buttonVariants } from '@/components/ui/button'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { useApp } from '@/lib/store'
import type { Role } from '@/lib/data'
import { cn } from '@/lib/utils'

const roleLabels: Record<Role, string> = {
  comprador: 'Comprador',
  productor: 'Productor',
  admin: 'Administrador',
}

export function AccountMenu({
  align = 'end',
  inverted = false,
}: {
  align?: 'start' | 'end'
  inverted?: boolean
}) {
  const {
    role,
    isLoggedIn,
    authReady,
    logout,
    profile,
  } = useApp()

  const router = useRouter()

  if (!authReady) {
    return (
      <div
        className="h-8 w-24 animate-pulse rounded-md bg-muted"
        aria-label="Cargando cuenta"
      />
    )
  }

  if (!isLoggedIn) {
    return (
      <Link
        href="/login"
        className={cn(buttonVariants({ size: 'sm' }))}
      >
        <LogIn
          data-icon="inline-start"
          aria-hidden="true"
        />
        Iniciar sesión
      </Link>
    )
  }

  const name = profile.name.trim() || 'Usuario'

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'flex items-center gap-2 rounded-full p-0.5 pr-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          inverted
            ? 'hover:bg-sidebar-accent'
            : 'hover:bg-muted',
        )}
        aria-label="Abrir menú de cuenta"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>

        <span className="hidden text-sm font-medium md:inline">
          {name.split(' ')[0]}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        className="w-60"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm font-medium text-foreground">
              {name}
            </span>

            <span className="block text-xs font-normal text-muted-foreground">
              {roleLabels[role]}
            </span>

            <span className="block truncate text-xs font-normal text-muted-foreground">
              {profile.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {role === 'comprador' && (
          <>
            <DropdownMenuItem
              onClick={() => router.push('/')}
            >
              <ShoppingBasket aria-hidden="true" />
              Ir a la tienda
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => router.push('/perfil')}
            >
              <User aria-hidden="true" />
              Mi perfil
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => router.push('/pedidos')}
            >
              <Package aria-hidden="true" />
              Mis pedidos
            </DropdownMenuItem>
          </>
        )}

        {role === 'productor' && (
          <>
            <DropdownMenuItem
              onClick={() => router.push('/productor')}
            >
              <Tractor aria-hidden="true" />
              Mi panel
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push('/productor/productos')
              }
            >
              <Package aria-hidden="true" />
              Mis productos
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push('/productor/ajustes')
              }
            >
              <Settings aria-hidden="true" />
              Configuración
            </DropdownMenuItem>
          </>
        )}

        {role === 'admin' && (
          <>
            <DropdownMenuItem
              onClick={() => router.push('/admin')}
            >
              <ShieldCheck aria-hidden="true" />
              Panel administrativo
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push('/admin/usuarios')
              }
            >
              <User aria-hidden="true" />
              Gestionar usuarios
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            logout()
            router.replace('/login')
          }}
        >
          <LogOut aria-hidden="true" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
