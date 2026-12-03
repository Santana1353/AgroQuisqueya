
'use client'

import { useLocalStorage } from '@/lib/use-local-storage'

import {
  getUsers,
  saveUsers,
  type DemoUser,
} from '@/lib/auth'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  getProducer,
  getUnitPrice,
  initialOrders,
  initialProducts,
  type BuyerType,
  type Fulfillment,
  type Order,
  type OrderStatus,
  type Product,
  type Role,
} from '@/lib/data'

export const CURRENT_BUYER_ID = 'u1'
export const CURRENT_PRODUCER_ID = 'p1'

export type CartItem = {
  productId: string
  qty: number
}

export type UserProfile = {
  name: string
  email: string
  phone: string
  buyerType: BuyerType
  province: string
  address: string
}

const emptyProfile: UserProfile = {
  name: '',
  email: '',
  phone: '',
  buyerType: 'individual',
  province: '',
  address: '',
}

type AppState = {
  role: Role
  isLoggedIn: boolean
  authReady: boolean
  currentUser: DemoUser | null
  login: (user: DemoUser) => void
  logout: () => void
  profile: UserProfile
  updateProfile: (profile: UserProfile) => void
  products: Product[]
  saveProduct: (product: Product) => void
  deleteProduct: (id: string) => void
  cart: CartItem[]
  addToCart: (productId: string, qty: number) => void
  setCartQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void
  fulfillment: Record<string, Fulfillment>
  setFulfillment: (producerId: string, value: Fulfillment) => void
  orders: Order[]
  placeOrders: (address: string) => string[]
  updateOrderStatus: (id: string, status: OrderStatus) => void
  settleOrders: (ids: string[]) => void
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({
  children,
}: {
  children: ReactNode
}) {

  // AUTENTICACIÓN Y SESIÓN

  const [currentUser, setCurrentUser, sessionLoaded] =
    useLocalStorage<DemoUser | null>(
      'agroquisqueya-session-v1',
      null
    )

  const [sessionVerified, setSessionVerified] =
    useState(false)

  const authReady = sessionLoaded && sessionVerified

  const role: Role =
    currentUser?.role ?? 'comprador'

  const isLoggedIn =
    currentUser !== null && currentUser.active

  const profile: UserProfile = currentUser
    ? {
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        buyerType: currentUser.buyerType,
        province: currentUser.province,
        address: currentUser.address,
      }
    : emptyProfile

  // VERIFICAR QUE LA CUENTA SIGA ACTIVA

  useEffect(() => {
    if (!sessionLoaded) return

    const verifySession = () => {
      setCurrentUser((previousUser) => {
        if (!previousUser) return null

        const registeredUser = getUsers().find(
          (user) => user.id === previousUser.id
        )

        if (!registeredUser || !registeredUser.active) {
          return null
        }

        if (
          JSON.stringify(previousUser) ===
          JSON.stringify(registeredUser)
        ) {
          return previousUser
        }

        return registeredUser
      })

      setSessionVerified(true)
    }

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === 'agroquisqueya-users-v1' ||
        event.key === null
      ) {
        verifySession()
      }
    }

    verifySession()

    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', verifySession)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', verifySession)
    }
  }, [sessionLoaded, setCurrentUser])

  // INICIAR SESIÓN

  const login = useCallback((user: DemoUser) => {
    const registeredUser = getUsers().find(
      (u) => u.id === user.id
    )

    if (!registeredUser || !registeredUser.active) {
      throw new Error('Esta cuenta no está disponible.')
    }

    setCurrentUser(registeredUser)
  }, [setCurrentUser])

  // CERRAR SESIÓN

  const logout = useCallback(() => {
    setCurrentUser(null)
  }, [setCurrentUser])

  // ACTUALIZAR PERFIL Y REGISTRO DEL USUARIO

  const updateProfile = useCallback(
    (newProfile: UserProfile) => {
      if (!currentUser) return

      const users = getUsers()

      const registeredUser = users.find(
        (u) => u.id === currentUser.id
      )

      if (!registeredUser || !registeredUser.active) {
        setCurrentUser(null)
        return
      }

      const updatedUser: DemoUser = {
        ...registeredUser,
        name: newProfile.name.trim() || registeredUser.name,
        phone: newProfile.phone,
        buyerType: newProfile.buyerType,
        province: newProfile.province,
        address: newProfile.address,
      }

      const updatedUsers = users.map((user) =>
        user.id === updatedUser.id
          ? updatedUser
          : user
      )

      saveUsers(updatedUsers)
      setCurrentUser(updatedUser)
    },
    [currentUser, setCurrentUser]
  )

  // PRODUCTOS, CARRITO Y PEDIDOS

  const [products, setProducts] =
    useState<Product[]>(initialProducts)

  const [cart, setCart] = useState<CartItem[]>([
    { productId: 'tomate-bugalu', qty: 6 },
    { productId: 'aguacate-semil', qty: 4 },
  ])

  const [fulfillment, setFulfillmentState] =
    useState<Record<string, Fulfillment>>({})

  const [orders, setOrders] =
    useState<Order[]>(initialOrders)

  const [storageReady, setStorageReady] =
    useState(false)

  // RECUPERAR LOS DATOS COMERCIALES

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        'agroquisqueya-commerce-v1'
      )

      if (saved) {
        const parsed = JSON.parse(saved) as Partial<{
          cart: CartItem[]
          products: Product[]
          orders: Order[]
          fulfillment: Record<string, Fulfillment>
        }>

        if (Array.isArray(parsed.cart)) {
          setCart(parsed.cart)
        }

        if (Array.isArray(parsed.products)) {
          setProducts(parsed.products)
        }

        if (Array.isArray(parsed.orders)) {
          setOrders(parsed.orders)
        }

        if (
          parsed.fulfillment &&
          typeof parsed.fulfillment === 'object'
        ) {
          setFulfillmentState(parsed.fulfillment)
        }
      }
    } catch (error) {
      console.error(
        'Error al recuperar los datos comerciales:',
        error
      )
    } finally {
      setStorageReady(true)
    }
  }, [])

  // GUARDAR LOS DATOS COMERCIALES

  useEffect(() => {
    if (!storageReady) return

    try {
      window.localStorage.setItem(
        'agroquisqueya-commerce-v1',
        JSON.stringify({
          cart,
          products,
          orders,
          fulfillment,
        })
      )
    } catch (error) {
      console.error(
        'Error al guardar los datos comerciales:',
        error
      )
    }
  }, [
    storageReady,
    cart,
    products,
    orders,
    fulfillment,
  ])

  // GUARDAR Y EDITAR PRODUCTOS

  const saveProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const exists = prev.some(
        (p) => p.id === product.id
      )

      return exists
        ? prev.map((p) =>
            p.id === product.id ? product : p
          )
        : [product, ...prev]
    })
  }, [])

  // ELIMINAR PRODUCTOS

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) =>
      prev.filter((p) => p.id !== id)
    )

    setCart((prev) =>
      prev.filter((c) => c.productId !== id)
    )
  }, [])

  // AGREGAR PRODUCTOS AL CARRITO

  const addToCart = useCallback(
    (productId: string, qty: number) => {
      setCart((prev) => {
        const existing = prev.find(
          (c) => c.productId === productId
        )

        if (existing) {
          return prev.map((c) =>
            c.productId === productId
              ? { ...c, qty: c.qty + qty }
              : c
          )
        }

        return [...prev, { productId, qty }]
      })
    },
    []
  )

  // MODIFICAR CANTIDAD EN EL CARRITO

  const setCartQty = useCallback(
    (productId: string, qty: number) => {
      setCart((prev) =>
        qty <= 0
          ? prev.filter(
              (c) => c.productId !== productId
            )
          : prev.map((c) =>
              c.productId === productId
                ? { ...c, qty }
                : c
            )
      )
    },
    []
  )

  // ELIMINAR PRODUCTOS DEL CARRITO

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) =>
        prev.filter(
          (c) => c.productId !== productId
        )
      )
    },
    []
  )

  // MÉTODO DE ENTREGA

  const setFulfillment = useCallback(
    (producerId: string, value: Fulfillment) => {
      setFulfillmentState((prev) => ({
        ...prev,
        [producerId]: value,
      }))
    },
    []
  )

  // REALIZAR PEDIDOS

  const placeOrders = useCallback(
    (address: string) => {
      if (
        !currentUser ||
        currentUser.role !== 'comprador'
      ) {
        return []
      }

      const registeredUser = getUsers().find(
        (u) => u.id === currentUser.id
      )

      if (!registeredUser || !registeredUser.active) {
        return []
      }

      if (cart.length === 0) return []

      // Validar productos y existencias

      for (const item of cart) {
        const product = products.find(
          (p) => p.id === item.productId
        )

        if (
          !product ||
          !product.active ||
          item.qty <= 0 ||
          item.qty > product.stock
        ) {
          return []
        }
      }

      // Agrupar productos por productor

      const groups = new Map<string, CartItem[]>()

      for (const item of cart) {
        const product = products.find(
          (p) => p.id === item.productId
        )

        if (!product) continue

        groups.set(product.producerId, [
          ...(groups.get(product.producerId) ?? []),
          item,
        ])
      }

      const created: Order[] = []

      let seq = 10500 + orders.length

      for (const [producerId, items] of groups) {
        const producer = getProducer(producerId)

        const mode: Fulfillment =
          fulfillment[producerId] ??
          (producer?.offersDelivery
            ? 'delivery'
            : 'pickup')

        created.push({
          id: `AQ-${seq++}`,

          buyerId: currentUser.id,

          buyerName: currentUser.name,

          buyerType: currentUser.buyerType,

          producerId,

          date: new Date().toISOString(),

          items: items.map((i) => {
            const product = products.find(
              (p) => p.id === i.productId
            )!

            return {
              productId: product.id,
              name: product.name,
              unit: product.unit,
              qty: i.qty,
              unitPrice: getUnitPrice(product, i.qty),
            }
          }),

          fulfillment: mode,

          deliveryFee:
            mode === 'delivery'
              ? (producer?.deliveryFee ?? 0)
              : 0,

          address:
            mode === 'delivery'
              ? address
              : (producer?.pickupAddress ?? ''),

          status: 'pendiente',
          paid: true,
          settled: false,
        })
      }

      // Actualizar existencias

      setProducts((prev) =>
        prev.map((p) => {
          const item = cart.find(
            (c) => c.productId === p.id
          )

          return item
            ? {
                ...p,
                stock: Math.max(
                  0,
                  p.stock - item.qty
                ),
              }
            : p
        })
      )

      // Guardar pedidos y limpiar carrito

      setOrders((prev) => [...created, ...prev])

      setCart([])
      setFulfillmentState({})

      return created.map((o) => o.id)
    },
    [
      cart,
      products,
      orders.length,
      fulfillment,
      currentUser,
    ]
  )

  // ACTUALIZAR ESTADO DE PEDIDOS

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, status }
            : o
        )
      )
    },
    []
  )

  // LIQUIDACIÓN DE PEDIDOS

  const settleOrders = useCallback(
    (ids: string[]) => {
      setOrders((prev) =>
        prev.map((o) =>
          ids.includes(o.id)
            ? { ...o, settled: true }
            : o
        )
      )
    },
    []
  )

  // INFORMACIÓN DISPONIBLE EN TODA LA APLICACIÓN

  const value = useMemo<AppState>(
    () => ({
      role,
      isLoggedIn,
      authReady,
      currentUser,
      login,
      logout,
      profile,
      updateProfile,
      products,
      saveProduct,
      deleteProduct,
      cart,
      addToCart,
      setCartQty,
      removeFromCart,
      fulfillment,
      setFulfillment,
      orders,
      placeOrders,
      updateOrderStatus,
      settleOrders,
    }),
    [
      role,
      isLoggedIn,
      authReady,
      currentUser,
      login,
      logout,
      profile,
      updateProfile,
      products,
      saveProduct,
      deleteProduct,
      cart,
      addToCart,
      setCartQty,
      removeFromCart,
      fulfillment,
      setFulfillment,
      orders,
      placeOrders,
      updateOrderStatus,
      settleOrders,
    ]
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)

  if (!ctx) {
    throw new Error(
      'useApp must be used within AppProvider'
    )
  }

  return ctx
}
