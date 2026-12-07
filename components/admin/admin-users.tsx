
'use client'

import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'

import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { PageHeader } from '@/components/panel/panel-shell'
import { formatDate } from '@/lib/data'

import {
  getUsers,
  setUserActive,
  type DemoUser,
} from '@/lib/auth'

export function AdminUsers() {
  const [users, setUsers] = useState<DemoUser[]>([])
  const [filter, setFilter] = useState('todos')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const refreshUsers = () => {
      setUsers(getUsers())
      setLoading(false)
    }

    refreshUsers()

    window.addEventListener('storage', refreshUsers)
    window.addEventListener('focus', refreshUsers)

    return () => {
      window.removeEventListener('storage', refreshUsers)
      window.removeEventListener('focus', refreshUsers)
    }
  }, [])

  const visible = users.filter(
    (u) =>
      (filter === 'todos' || u.role === filter) &&
      (
        u.name.toLowerCase().includes(
          query.trim().toLowerCase()
        ) ||
        u.email.toLowerCase().includes(
          query.trim().toLowerCase()
        )
      )
  )

  const handleStatusChange = (
    user: DemoUser,
    active: boolean
  ) => {
    try {
      const updatedUsers = setUserActive(
        user.id,
        active
      )

      setUsers(updatedUsers)

      toast.success(
        `${user.name}: cuenta ${
          active ? 'activada' : 'desactivada'
        } correctamente.`
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar el usuario.'
      )
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Usuarios"
        description="Gestiona compradores y productores registrados."
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Total de usuarios
          </p>
          <p className="mt-1 text-2xl font-bold">
            {users.length}
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Compradores
          </p>
          <p className="mt-1 text-2xl font-bold">
            {
              users.filter(
                (u) => u.role === 'comprador'
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Productores
          </p>
          <p className="mt-1 text-2xl font-bold">
            {
              users.filter(
                (u) => u.role === 'productor'
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Cuentas activas
          </p>
          <p className="mt-1 text-2xl font-bold text-green-600">
            {users.filter((u) => u.active).length}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(String(v))}
        >
          <TabsList>
            <TabsTrigger value="todos">
              Todos
            </TabsTrigger>

            <TabsTrigger value="comprador">
              Compradores
            </TabsTrigger>

            <TabsTrigger value="productor">
              Productores
            </TabsTrigger>

            <TabsTrigger value="admin">
              Admin
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />

          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o correo"
            aria-label="Buscar usuarios"
            className="pl-8"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Rol</TableHead>

              <TableHead className="hidden md:table-cell">
                Provincia
              </TableHead>

              <TableHead className="hidden md:table-cell">
                Registro
              </TableHead>

              <TableHead className="text-right">
                Activo
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground"
                >
                  Cargando usuarios...
                </TableCell>
              </TableRow>
            ) : visible.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground"
                >
                  No se encontraron usuarios.
                </TableCell>
              </TableRow>
            ) : (
              visible.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <p className="font-medium">
                      {u.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {u.email}
                    </p>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm capitalize">
                      {u.role}
                    </span>

                    {u.role === 'comprador' && (
                      <span className="block text-xs text-muted-foreground capitalize">
                        {u.buyerType}
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="hidden md:table-cell">
                    {u.province}
                  </TableCell>

                  <TableCell className="hidden md:table-cell">
                    {formatDate(u.joined)}
                  </TableCell>

                  <TableCell className="text-right">
                    <Switch
                      checked={u.active}
                      disabled={u.role === 'admin'}
                      aria-label={`${
                        u.active
                          ? 'Desactivar'
                          : 'Activar'
                      } a ${u.name}`}
                      onCheckedChange={(active) =>
                        handleStatusChange(u, active)
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Mostrando {visible.length} de {users.length} usuarios.
      </p>
    </div>
  )
}
