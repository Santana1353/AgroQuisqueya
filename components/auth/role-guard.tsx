
'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import type { Role } from '@/lib/data'

type RoleGuardProps = {
  children: ReactNode
  allowedRoles: Role[]
}

const roleHome: Record<Role, string> = {
  comprador: '/',
  productor: '/productor',
  admin: '/admin',
}

export function RoleGuard({
  children,
  allowedRoles,
}: RoleGuardProps) {
  const router = useRouter()

  const { authReady, isLoggedIn, role } = useApp()

  const hasPermission =
    isLoggedIn && allowedRoles.includes(role)

  useEffect(() => {
    if (!authReady) return

    if (!isLoggedIn) {
      router.replace('/login')
      return
    }

    if (!hasPermission) {
      router.replace(roleHome[role])
    }
  }, [
    authReady,
    isLoggedIn,
    hasPermission,
    role,
    router,
  ])

  if (!authReady || !hasPermission) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">
          {!authReady
            ? 'Verificando sesión...'
            : 'Redirigiendo...'}
        </p>
      </div>
    )
  }

  return <>{children}</>
}
