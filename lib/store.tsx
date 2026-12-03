'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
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

export type CartItem = { productId: string; qty: number }

export type UserProfile = {
  name: string
  email: string
  phone: string
  buyerType: BuyerType
  province: string
  address: string
}

type AppState = {
  role: Role
  setRole: (role: Role) => void
  isLoggedIn: boolean
  login: (role: Role) => void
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('comprador')
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [profile, setProfile] = useState<UserProfile>({
    name: 'María Rodríguez',
    email: 'maria.rodriguez@correo.do',
    phone: '809-555-0142',
    buyerType: 'individual',
    province: 'Santo Domingo',
    address: 'Calle El Conde #45, Zona Colonial, Santo Domingo',
  })
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [cart, setCart] = useState<CartItem[]>([
    { productId: 'tomate-bugalu', qty: 6 },
    { productId: 'aguacate-semil', qty: 4 },
  ])
  const [fulfillment, setFulfillmentState] = useState<Record<string, Fulfillment>>({})
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [storageReady, setStorageReady] = useState(false)

  // Persistencia local para que el prototipo conserve las compras al recargar.
  // En producción estos datos deben guardarse en la API y en SQL Server.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('agroquisqueya-commerce-v1')
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<{ cart: CartItem[]; products: Product[]; orders: Order[]; fulfillment: Record<string, Fulfillment> }>
        if (Array.isArray(parsed.cart)) setCart(parsed.cart)
        if (Array.isArray(parsed.products)) setProducts(parsed.products)
        if (Array.isArray(parsed.orders)) setOrders(parsed.orders)
        if (parsed.fulfillment && typeof parsed.fulfillment === 'object') setFulfillmentState(parsed.fulfillment)
      }
    } catch {
      window.localStorage.removeItem('agroquisqueya-commerce-v1')
    } finally {
      setStorageReady(true)
    }
  }, [])

  useEffect(() => {
    if (!storageReady) return
    try {
      window.localStorage.setItem('agroquisqueya-commerce-v1', JSON.stringify({ cart, products, orders, fulfillment }))
    } catch {
      // El prototipo sigue funcionando aunque el navegador bloquee el almacenamiento local.
    }
  }, [storageReady, cart, products, orders, fulfillment])

  const saveProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id)
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev]
    })
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
    setCart((prev) => prev.filter((c) => c.productId !== id))
  }, [])

  const addToCart = useCallback((productId: string, qty: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId)
      if (existing) {
        return prev.map((c) => (c.productId === productId ? { ...c, qty: c.qty + qty } : c))
      }
      return [...prev, { productId, qty }]
    })
  }, [])

  const setCartQty = useCallback((productId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => c.productId !== productId)
        : prev.map((c) => (c.productId === productId ? { ...c, qty } : c)),
    )
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId))
  }, [])

  const setFulfillment = useCallback((producerId: string, value: Fulfillment) => {
    setFulfillmentState((prev) => ({ ...prev, [producerId]: value }))
  }, [])

  const placeOrders = useCallback(
    (address: string) => {
      if (cart.length === 0) return []
      for (const item of cart) {
        const product = products.find((p) => p.id === item.productId)
        if (!product || !product.active || item.qty <= 0 || item.qty > product.stock) return []
      }
      const groups = new Map<string, CartItem[]>()
      for (const item of cart) {
        const product = products.find((p) => p.id === item.productId)
        if (!product) continue
        groups.set(product.producerId, [...(groups.get(product.producerId) ?? []), item])
      }

      const created: Order[] = []
      let seq = 10500 + orders.length
      for (const [producerId, items] of groups) {
        const producer = getProducer(producerId)
        const mode: Fulfillment =
          fulfillment[producerId] ?? (producer?.offersDelivery ? 'delivery' : 'pickup')
        created.push({
          id: `AQ-${seq++}`,
          buyerId: CURRENT_BUYER_ID,
          buyerName: profile.name,
          buyerType: profile.buyerType,
          producerId,
          date: new Date().toISOString(),
          items: items.map((i) => {
            const product = products.find((p) => p.id === i.productId)!
            return {
              productId: product.id,
              name: product.name,
              unit: product.unit,
              qty: i.qty,
              unitPrice: getUnitPrice(product, i.qty),
            }
          }),
          fulfillment: mode,
          deliveryFee: mode === 'delivery' ? (producer?.deliveryFee ?? 0) : 0,
          address: mode === 'delivery' ? address : (producer?.pickupAddress ?? ''),
          status: 'pendiente',
          paid: true,
          settled: false,
        })
      }

      setProducts((prev) =>
        prev.map((p) => {
          const item = cart.find((c) => c.productId === p.id)
          return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p
        }),
      )
      setOrders((prev) => [...created, ...prev])
      setCart([])
      setFulfillmentState({})
      return created.map((o) => o.id)
    },
    [cart, products, orders.length, fulfillment, profile],
  )

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
  }, [])

  const settleOrders = useCallback((ids: string[]) => {
    setOrders((prev) => prev.map((o) => (ids.includes(o.id) ? { ...o, settled: true } : o)))
  }, [])

  const value = useMemo<AppState>(
    () => ({
      role,
      setRole,
      isLoggedIn,
      login: (r) => {
        setRole(r)
        setIsLoggedIn(true)
      },
      logout: () => setIsLoggedIn(false),
      profile,
      updateProfile: setProfile,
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
      profile,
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
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
