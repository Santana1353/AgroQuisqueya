'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LogIn, LogOut, Package, ShieldCheck, Tractor, User, ShoppingBasket } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useApp } from '@/lib/store'
import type { Role } from '@/lib/data'
import { cn } from '@/lib/utils'

const roleHome: Record<Role, string> = {
  comprador: '/',
  productor: '/productor',
  admin: '/admin',
}

const roleNames: Record<Role, string> = {
  comprador: 'María Rodríguez',
  productor: 'Ramón Peralta',
  admin: 'Admin AgroQuisqueya',
}

export function AccountMenu({ align = 'end', inverted = false }: { align?: 'start' | 'end'; inverted?: boolean }) {
  const { role, setRole, isLoggedIn, logout, profile } = useApp()
  const router = useRouter()

  if (!isLoggedIn) {
    return (
      <Link href="/login" className={cn(buttonVariants({ size: 'sm' }))}>
        <LogIn data-icon="inline-start" aria-hidden="true" />
        Iniciar sesión
      </Link>
    )
  }

  const name = role === 'comprador' ? profile.name : roleNames[role]
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'flex items-center gap-2 rounded-full p-0.5 pr-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          inverted ? 'hover:bg-sidebar-accent' : 'hover:bg-muted',
        )}
        aria-label="Abrir menú de cuenta"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">{initials}</AvatarFallback>
        </Avatar>
        <span className="hidden text-sm font-medium md:inline">{name.split(' ')[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm font-medium text-foreground">{name}</span>
            <span className="block text-xs font-normal capitalize text-muted-foreground">{role}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs text-muted-foreground">Ver como (demo)</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={role}
            onValueChange={(value) => {
              const next = value as Role
              setRole(next)
              router.push(roleHome[next])
            }}
          >
            <DropdownMenuRadioItem value="comprador">
              <ShoppingBasket aria-hidden="true" />
              Comprador
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="productor">
              <Tractor aria-hidden="true" />
              Productor
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="admin">
              <ShieldCheck aria-hidden="true" />
              Administrador
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {role === 'comprador' && (
          <>
            <DropdownMenuItem onClick={() => router.push('/perfil')}>
              <User aria-hidden="true" />
              Mi perfil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/pedidos')}>
              <Package aria-hidden="true" />
              Mis pedidos
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            logout()
            router.push('/login')
          }}
        >
          <LogOut aria-hidden="true" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
