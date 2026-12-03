'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Building2, ShieldCheck, Tractor, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/shared/logo'
import type { Role } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

const home: Record<Role, string> = { comprador: '/', productor: '/productor', admin: '/admin' }

export function AuthForm({ mode }: { mode: 'login' | 'registro' }) {
  const router = useRouter()
  const params = useSearchParams()
  const { login } = useApp()
  const initial = params.get('tipo') === 'productor' ? 'productor' : 'individual'
  const [type, setType] = useState<'individual' | 'comercial' | 'productor' | 'admin'>(initial)
  const isLogin = mode === 'login'

  const options = isLogin
    ? ([
        { value: 'individual', label: 'Comprador', icon: User },
        { value: 'productor', label: 'Productor', icon: Tractor },
        { value: 'admin', label: 'Admin', icon: ShieldCheck },
      ] as const)
    : ([
        { value: 'individual', label: 'Individual', icon: User },
        { value: 'comercial', label: 'Comercial', icon: Building2 },
        { value: 'productor', label: 'Productor', icon: Tractor },
      ] as const)

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/50 px-4 py-10">
      <Logo className="mb-6" />
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm">
        <h1 className="font-serif text-2xl font-semibold">{isLogin ? 'Inicia sesión' : 'Crea tu cuenta'}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isLogin ? 'Accede a tus pedidos y a tu panel.' : 'Compra directo del campo o vende tu cosecha sin intermediarios.'}
        </p>

        <form
          className="mt-5 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const role: Role = type === 'productor' ? 'productor' : type === 'admin' ? 'admin' : 'comprador'
            login(role)
            router.push(home[role])
          }}
        >
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{isLogin ? 'Entrar como' : 'Tipo de cuenta'}</legend>
            <div className="grid grid-cols-3 gap-2">
              {options.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    'flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                    type === opt.value && 'border-primary bg-secondary',
                  )}
                >
                  <input type="radio" name="tipo" className="sr-only" checked={type === opt.value} onChange={() => setType(opt.value)} />
                  <opt.icon className="size-5" aria-hidden="true" />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          {!isLogin && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="a-nombre">{type === 'comercial' ? 'Nombre del negocio' : type === 'productor' ? 'Nombre de la finca' : 'Nombre completo'}</Label>
              <Input id="a-nombre" required autoComplete="name" />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="a-correo">Correo electrónico</Label>
            <Input id="a-correo" type="email" required autoComplete="email" placeholder="tu@correo.do" />
          </div>
          {!isLogin && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="a-tel">Teléfono</Label>
              <Input id="a-tel" type="tel" required autoComplete="tel" placeholder="809-555-0000" />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="a-pass">Contraseña</Label>
            <Input id="a-pass" type="password" required minLength={8} autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </div>

          <Button type="submit" size="lg" className="h-11 w-full">
            {isLogin ? 'Entrar' : 'Crear cuenta'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <Link href={isLogin ? '/registro' : '/login'} className="font-medium text-primary hover:underline">
            {isLogin ? 'Regístrate' : 'Inicia sesión'}
          </Link>
        </p>
      </div>
    </div>
  )
}
