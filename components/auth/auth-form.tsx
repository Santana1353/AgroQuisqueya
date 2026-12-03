
'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import {
  Building2,
  ShieldCheck,
  Tractor,
  User,
  AlertCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/shared/logo'

import type { Role } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

import {
  authenticateUser,
  registerUser,
  DEMO_PASSWORD,
} from '@/lib/auth'

const home: Record<Role, string> = {
  comprador: '/',
  productor: '/productor',
  admin: '/admin',
}

const provinces = [
  'Azua',
  'Bahoruco',
  'Barahona',
  'Dajabón',
  'Distrito Nacional',
  'Duarte',
  'Elías Piña',
  'El Seibo',
  'Espaillat',
  'Hato Mayor',
  'Hermanas Mirabal',
  'Independencia',
  'La Altagracia',
  'La Romana',
  'La Vega',
  'María Trinidad Sánchez',
  'Monseñor Nouel',
  'Monte Cristi',
  'Monte Plata',
  'Pedernales',
  'Peravia',
  'Puerto Plata',
  'Samaná',
  'San Cristóbal',
  'San José de Ocoa',
  'San Juan',
  'San Pedro de Macorís',
  'Sánchez Ramírez',
  'Santiago',
  'Santiago Rodríguez',
  'Santo Domingo',
  'Valverde',
]

type AccountType =
  | 'individual'
  | 'comercial'
  | 'productor'
  | 'admin'

export function AuthForm({
  mode,
}: {
  mode: 'login' | 'registro'
}) {
  const router = useRouter()
  const params = useSearchParams()
  const { login, authReady } = useApp()

  const initial =
    params.get('tipo') === 'productor'
      ? 'productor'
      : 'individual'

  const [type, setType] =
    useState<AccountType>(initial)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [province, setProvince] = useState('')
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const isLogin = mode === 'login'

  const options = isLogin
    ? ([
        {
          value: 'individual',
          label: 'Comprador',
          icon: User,
        },
        {
          value: 'productor',
          label: 'Productor',
          icon: Tractor,
        },
        {
          value: 'admin',
          label: 'Admin',
          icon: ShieldCheck,
        },
      ] as const)
    : ([
        {
          value: 'individual',
          label: 'Individual',
          icon: User,
        },
        {
          value: 'comercial',
          label: 'Comercial',
          icon: Building2,
        },
        {
          value: 'productor',
          label: 'Productor',
          icon: Tractor,
        },
      ] as const)

  function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()
    setError('')

    if (!authReady) return

    const role: Role =
      type === 'productor'
        ? 'productor'
        : type === 'admin'
          ? 'admin'
          : 'comprador'

    try {
      if (isLogin) {
        const user = authenticateUser(
          email,
          password,
          role
        )

        login(user)
        router.replace(home[user.role])
        return
      }

      if (
        !name.trim() ||
        !email.trim() ||
        !phone.trim() ||
        !province ||
        !address.trim()
      ) {
        throw new Error(
          'Completa todos los campos obligatorios.'
        )
      }

      const user = registerUser(
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          province,
          address: address.trim(),
          role,
          buyerType:
            type === 'comercial'
              ? 'comercial'
              : 'individual',
        },
        password
      )

      login(user)
      router.replace(home[user.role])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ha ocurrido un error. Inténtalo nuevamente.'
      )
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/50 px-4 py-10">

      <Logo className="mb-6" />

      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm">

        <h1 className="font-serif text-2xl font-semibold">
          {isLogin
            ? 'Inicia sesión'
            : 'Crea tu cuenta'}
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          {isLogin
            ? 'Accede a tus pedidos y a tu panel.'
            : 'Compra directo del campo o vende tu cosecha sin intermediarios.'}
        </p>

        <form
          className="mt-5 flex flex-col gap-4"
          onSubmit={handleSubmit}
        >

          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              {isLogin
                ? 'Entrar como'
                : 'Tipo de cuenta'}
            </legend>

            <div className="grid grid-cols-3 gap-2">
              {options.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                 'flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                    type === opt.value &&
                      'border-primary bg-secondary'
                  )}
                >
                  <input
                    type="radio"
                    name="tipo"
                    className="sr-only"
                    checked={type === opt.value}
                    onChange={() => {
                      setType(opt.value)
                      setError('')
                    }}
                  />

                  <opt.icon
                    className="size-5"
                    aria-hidden="true"
                  />

                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          {!isLogin && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="a-nombre">
                {type === 'comercial'
                  ? 'Nombre del negocio'
                  : type === 'productor'
                    ? 'Nombre de la finca'
                    : 'Nombre completo'}
              </Label>

              <Input
                id="a-nombre"
                required
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Nombre de prueba"
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="a-correo">
              Correo electrónico
            </Label>

            <Input
              id="a-correo"
              type="email"
              required
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="usuario@example.com"
            />
          </div>

          {!isLogin && (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="a-tel">
                  Teléfono
                </Label>

                <Input
                  id="a-tel"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                  placeholder="809-555-0100"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="a-provincia">
                  Provincia
                </Label>

                <select
                  id="a-provincia"
                  required
                  value={province}
                  onChange={(e) =>
                    setProvince(e.target.value)
                  }
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">
                    Selecciona una provincia
                  </option>

                  {provinces.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="a-direccion">
                  Dirección
                </Label>

                <Input
                  id="a-direccion"
                  required
                  value={address}
                  onChange={(e) =>
                    setAddress(e.target.value)
                  }
                  placeholder="Dirección de prueba"
                />
              </div>
            </>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="a-pass">
              Contraseña
            </Label>

            <Input
              id="a-pass"
              type="password"
              required
              minLength={8}
              autoComplete={
                isLogin
                  ? 'current-password'
                  : 'new-password'
              }
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Contraseña de demostración"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="size-5 shrink-0" />
              {error}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={!authReady}
            className="h-11 w-full"
          >
            {!authReady
              ? 'Cargando...'
              : isLogin
                ? 'Entrar'
                : 'Crear cuenta'}
          </Button>
        </form>

        <div className="mt-5 rounded-lg border bg-muted/50 p-3 text-xs">

          <p className="mb-2 font-semibold">
            Modo demostración
          </p>

          <p className="mb-2 text-muted-foreground">
            Utiliza únicamente datos ficticios.
            No introduzcas contraseñas personales.
          </p>

          {isLogin && (
            <div className="space-y-1">
              <p>
                <strong>Comprador:</strong>{' '}
                comprador@example.com
              </p>

              <p>
                <strong>Productor:</strong>{' '}
                productor@example.com
              </p>

              <p>
                <strong>Administrador:</strong>{' '}
                admin@example.com
              </p>
            </div>
          )}

          <p className="mt-2">
            <strong>Contraseña de prueba:</strong>{' '}
            {DEMO_PASSWORD}
          </p>

        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isLogin
            ? '¿No tienes cuenta?'
            : '¿Ya tienes cuenta?'}{' '}

          <Link
            href={isLogin ? '/registro' : '/login'}
            className="font-medium text-primary hover:underline"
          >
            {isLogin
              ? 'Regístrate'
              : 'Inicia sesión'}
          </Link>
        </p>

        <Link
          href="/"
          className="mt-3 block text-center text-sm text-muted-foreground hover:text-primary"
        >
          Volver a la tienda
        </Link>

      </div>
    </div>
  )
}
