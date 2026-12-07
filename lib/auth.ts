
import { platformUsers, type Role } from '@/lib/data'
import type { UserProfile } from '@/lib/store'

export type DemoUser = UserProfile & {
  id: string
  role: Role
  active: boolean
  joined: string
}

export const DEMO_PASSWORD = 'Agro2026Demo'

const STORAGE_KEY = 'agroquisqueya-users-v1'

const initialUsers: DemoUser[] = [
  ...platformUsers.map((user): DemoUser => ({
    ...user,
    email:
      user.id === 'u1'
        ? 'comprador@example.com'
        : user.id === 'p1'
          ? 'productor@example.com'
          : `${user.id}@example.com`,
    phone: '',
    buyerType: user.buyerType ?? 'individual',
    address: '',
  })),
  {
    id: 'a1',
    name: 'Administrador AgroQuisqueya',
    email: 'admin@example.com',
    phone: '',
    role: 'admin',
    buyerType: 'individual',
    province: 'Santo Domingo',
    address: '',
    active: true,
    joined: '2025-01-01',
  },
]

export function getUsers(): DemoUser[] {
  if (typeof window === 'undefined') {
    return initialUsers
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      const users: DemoUser[] = JSON.parse(saved)

      if (Array.isArray(users)) {
        const missingUsers = initialUsers.filter(
          (initial) =>
            !users.some(
              (user) =>
                user.id === initial.id ||
                user.email.toLowerCase() ===
                  initial.email.toLowerCase()
            )
        )

        return [...users, ...missingUsers]
      }
    }
  } catch {
    return initialUsers
  }

  return initialUsers
}

export function saveUsers(users: DemoUser[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(users)
  )
}

export function setUserActive(
  id: string,
  active: boolean
): DemoUser[] {
  const users = getUsers()

  const user = users.find((u) => u.id === id)

  if (!user) {
    throw new Error('Usuario no encontrado.')
  }

  if (user.role === 'admin') {
    throw new Error(
      'No se puede desactivar una cuenta administrativa.'
    )
  }

  const updatedUsers = users.map((u) =>
    u.id === id ? { ...u, active } : u
  )

  saveUsers(updatedUsers)

  return updatedUsers
}

export function registerUser(
  data: Omit<DemoUser, 'id' | 'active' | 'joined'>,
  password: string
): DemoUser {
  const users = getUsers()
  const email = data.email.trim().toLowerCase()

  if (!data.name.trim() || !email) {
    throw new Error('Completa los campos obligatorios.')
  }

  if (
    data.role !== 'comprador' &&
    data.role !== 'productor'
  ) {
    throw new Error(
      'Este tipo de cuenta no está permitido.'
    )
  }

  if (password !== DEMO_PASSWORD) {
    throw new Error(
      'Utiliza la contraseña de demostración.'
    )
  }

  const exists = users.some(
    (user) => user.email.toLowerCase() === email
  )

  if (exists) {
    throw new Error('Este correo ya está registrado.')
  }

  const newUser: DemoUser = {
    ...data,
    name: data.name.trim(),
    email,
    id: crypto.randomUUID(),
    active: true,
    joined: new Date().toISOString().slice(0, 10),
  }

  saveUsers([...users, newUser])

  return newUser
}

export function authenticateUser(
  email: string,
  password: string,
  role: Role
): DemoUser {
  if (password !== DEMO_PASSWORD) {
    throw new Error('Correo o contraseña incorrectos.')
  }

  const user = getUsers().find(
    (u) =>
      u.email.toLowerCase() ===
        email.trim().toLowerCase() &&
      u.role === role
  )

  if (!user) {
    throw new Error(
      'Correo, contraseña o rol incorrectos.'
    )
  }

  if (!user.active) {
    throw new Error('Esta cuenta está desactivada.')
  }

  return user
}
