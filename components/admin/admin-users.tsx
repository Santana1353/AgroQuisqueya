'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/components/panel/panel-shell'
import { formatDate, platformUsers } from '@/lib/data'

export function AdminUsers() {
  const [users, setUsers] = useState(platformUsers)
  const [filter, setFilter] = useState('todos')
  const [query, setQuery] = useState('')

  const visible = users.filter(
    (u) =>
      (filter === 'todos' || u.role === filter) &&
      (u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase())),
  )

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Usuarios" description="Gestiona compradores y productores registrados." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(v) => setFilter(String(v))}>
          <TabsList>
            <TabsTrigger value="todos">Todos</TabsTrigger>
            <TabsTrigger value="comprador">Compradores</TabsTrigger>
            <TabsTrigger value="productor">Productores</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre o correo" aria-label="Buscar usuarios" className="pl-8" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className="hidden md:table-cell">Provincia</TableHead>
              <TableHead className="hidden md:table-cell">Registro</TableHead>
              <TableHead className="text-right">Activo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </TableCell>
                <TableCell>
                  <span className="text-sm capitalize">{u.role}</span>
                  {u.buyerType && <span className="block text-xs text-muted-foreground capitalize">{u.buyerType}</span>}
                </TableCell>
                <TableCell className="hidden md:table-cell">{u.province}</TableCell>
                <TableCell className="hidden md:table-cell">{formatDate(u.joined)}</TableCell>
                <TableCell className="text-right">
                  <Switch
                    checked={u.active}
                    aria-label={`${u.active ? 'Desactivar' : 'Activar'} a ${u.name}`}
                    onCheckedChange={(v) => {
                      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, active: v } : x)))
                      toast(`${u.name} ${v ? 'activado' : 'desactivado'}`)
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
