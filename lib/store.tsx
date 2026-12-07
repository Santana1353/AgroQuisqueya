'use client'

import { useLocalStorage } from '@/lib/use-local-storage'
import { getUsers, saveUsers, type DemoUser } from '@/lib/auth'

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
  getStatusFlow,
  initialOrders,
  initialProducts,
  type BuyerType,
  type Fulfillment,
  type GeoPoint,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type Product,
  type Role,
} from '@/lib/data'

export const CURRENT_BUYER_ID = 'u1'
export const CURRENT_PRODUCER_ID = 'p1'

export type CartItem = {
  productId: string
  qty: number
}

export type CartSummaryItem = {
  productId: string
  name: string
  unit: string
  qty: number
  unitPrice: number
  subtotal: number
}

export type CartSummaryGroup = {
  producerId: string
  producerName: string
  items: CartSummaryItem[]
  subtotal: number
  deliveryFee: number
  fulfillment: Fulfillment
  total: number
}

export type CartSummary = {
  groups: CartSummaryGroup[]
  productsSubtotal: number
  deliveryTotal: number
  total: number
  totalItems: number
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
  cartSummary: CartSummary
  addToCart: (productId: string, qty: number) => void
  setCartQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void

  fulfillment: Record<string, Fulfillment>
  setFulfillment: (
    producerId: string,
    value: Fulfillment
  ) => void

  orders: Order[]
  placeOrders: (
    address: string,
    paymentMethod?: PaymentMethod,
    destinationLocation?: GeoPoint
  ) => string[]

  updateOrderStatus: (
    id: string,
    status: OrderStatus
  ) => void
  cancelOrder: (id: string) => boolean

  confirmOrderPayment: (id: string) => void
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

  // VERIFICAR CUENTA ACTIVA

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

  // ACTUALIZAR PERFIL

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

      saveUsers(
        users.map((user) =>
          user.id === updatedUser.id
            ? updatedUser
            : user
        )
      )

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

  // RECUPERAR DATOS GUARDADOS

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

  // GUARDAR DATOS COMERCIALES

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

  // GUARDAR PRODUCTO

  const saveProduct = useCallback(
    (product: Product) => {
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
    },
    []
  )

  // ELIMINAR PRODUCTO

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) =>
        prev.filter((p) => p.id !== id)
      )

      setCart((prev) =>
        prev.filter((c) => c.productId !== id)
      )
    },
    []
  )

  // AGREGAR PRODUCTOS AL CARRITO

  const addToCart = useCallback(
    (productId: string, qty: number) => {
      const product = products.find(
        (p) => p.id === productId
      )

      if (
        !product ||
        !product.active ||
        !Number.isInteger(qty) ||
        qty <= 0 ||
        product.stock <= 0
      ) {
        return
      }

      setCart((prev) => {
        const existing = prev.find(
          (c) => c.productId === productId
        )

        if (existing) {
          return prev.map((c) =>
            c.productId === productId
              ? {
                  ...c,
                  qty: Math.min(
                    c.qty + qty,
                    product.stock
                  ),
                }
              : c
          )
        }

        return [
          ...prev,
          {
            productId,
            qty: Math.min(qty, product.stock),
          },
        ]
      })
    },
    [products]
  )

  // ACTUALIZAR CANTIDAD DEL CARRITO

  const setCartQty = useCallback(
    (productId: string, qty: number) => {
      if (!Number.isInteger(qty)) return

      if (qty <= 0) {
        setCart((prev) =>
          prev.filter(
            (c) => c.productId !== productId
          )
        )
        return
      }

      const product = products.find(
        (p) => p.id === productId
      )

      if (!product || !product.active) return

      if (product.stock <= 0) {
        setCart((prev) =>
          prev.filter(
            (c) => c.productId !== productId
          )
        )
        return
      }

      setCart((prev) =>
        prev.map((c) =>
          c.productId === productId
            ? {
                ...c,
                qty: Math.min(qty, product.stock),
              }
            : c
        )
      )
    },
    [products]
  )

  // ELIMINAR DEL CARRITO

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

  // RESUMEN DETALLADO DEL CARRITO

  const cartSummary = useMemo<CartSummary>(() => {
    const groupsMap = new Map<string, CartSummaryGroup>()

    for (const item of cart) {
      const product = products.find(
        (p) => p.id === item.productId
      )

      if (!product) continue

      const producer = getProducer(product.producerId)
      if (!producer) continue

      const unitPrice = getUnitPrice(product, item.qty)
      const subtotal = unitPrice * item.qty

      const selectedMode = fulfillment[product.producerId]
      let mode: Fulfillment

      if (
        selectedMode === 'delivery' &&
        producer.offersDelivery
      ) {
        mode = 'delivery'
      } else if (
        selectedMode === 'pickup' &&
        producer.offersPickup
      ) {
        mode = 'pickup'
      } else if (producer.offersDelivery) {
        mode = 'delivery'
      } else {
        mode = 'pickup'
      }

      if (!groupsMap.has(product.producerId)) {
        groupsMap.set(product.producerId, {
          producerId: product.producerId,
          producerName: producer.name,
          items: [],
          subtotal: 0,
          deliveryFee:
            mode === 'delivery'
              ? producer.deliveryFee
              : 0,
          fulfillment: mode,
          total: 0,
        })
      }

      const group = groupsMap.get(product.producerId)!

      group.items.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        qty: item.qty,
        unitPrice,
        subtotal,
      })

      group.subtotal += subtotal
      group.total = group.subtotal + group.deliveryFee
    }

    const groups = Array.from(groupsMap.values())

    const productsSubtotal = groups.reduce(
      (sum, group) => sum + group.subtotal,
      0
    )

    const deliveryTotal = groups.reduce(
      (sum, group) => sum + group.deliveryFee,
      0
    )

    return {
      groups,
      productsSubtotal,
      deliveryTotal,
      total: productsSubtotal + deliveryTotal,
      totalItems: cart.reduce(
        (sum, item) => sum + item.qty,
        0
      ),
    }
  }, [cart, products, fulfillment])

  // CREAR PEDIDOS

  const placeOrders = useCallback(
    (
      address: string,
      paymentMethod?: PaymentMethod,
      destinationLocation?: GeoPoint
    ): string[] => {

      if (!authReady || !storageReady) return []

      if (
        !currentUser ||
        currentUser.role !== 'comprador'
      ) {
        return []
      }

      const users = getUsers()

      const registeredUser = users.find(
        (u) => u.id === currentUser.id
      )

      if (
        !registeredUser ||
        !registeredUser.active ||
        registeredUser.role !== 'comprador'
      ) {
        return []
      }

      // VALIDAR MÉTODO DE PAGO

      if (
        paymentMethod !== 'efectivo' &&
        paymentMethod !== 'transferencia' &&
        paymentMethod !== 'tarjeta'
      ) {
        return []
      }

      if (cart.length === 0) return []

      // VALIDAR PRODUCTOS E INVENTARIO

      for (const item of cart) {
        const product = products.find(
          (p) => p.id === item.productId
        )

        if (
          !product ||
          !product.active ||
          !Number.isInteger(item.qty) ||
          item.qty <= 0 ||
          item.qty > product.stock
        ) {
          return []
        }

        const producerUser = users.find(
          (u) => u.id === product.producerId
        )

        if (
          !producerUser ||
          !producerUser.active ||
          producerUser.role !== 'productor'
        ) {
          return []
        }
      }

      // AGRUPAR PRODUCTOS POR PRODUCTOR

      const groups = new Map<string, CartItem[]>()

      for (const item of cart) {
        const product = products.find(
          (p) => p.id === item.productId
        )!

        groups.set(
          product.producerId,
          [
            ...(groups.get(product.producerId) ?? []),
            item,
          ]
        )
      }

      const created: Order[] = []

      let seq = 10500 + orders.length

      // CREAR UN PEDIDO POR PRODUCTOR

      for (const [producerId, items] of groups) {

        const producer = getProducer(producerId)

        if (!producer) return []

        const selectedMode = fulfillment[producerId]

        let mode: Fulfillment

        if (
          selectedMode === 'delivery' &&
          producer.offersDelivery
        ) {
          mode = 'delivery'
        } else if (
          selectedMode === 'pickup' &&
          producer.offersPickup
        ) {
          mode = 'pickup'
        } else if (producer.offersDelivery) {
          mode = 'delivery'
        } else if (producer.offersPickup) {
          mode = 'pickup'
        } else {
          return []
        }

        if (
          mode === 'delivery' &&
          (
            !address.trim() ||
            !destinationLocation ||
            !Number.isFinite(destinationLocation.latitude) ||
            !Number.isFinite(destinationLocation.longitude) ||
            destinationLocation.latitude < -90 ||
            destinationLocation.latitude > 90 ||
            destinationLocation.longitude < -180 ||
            destinationLocation.longitude > 180
          )
        ) {
          return []
        }

        if (
          mode === 'pickup' &&
          !producer.pickupAddress.trim()
        ) {
          return []
        }

        if (
          mode === 'delivery' &&
          (
            !Number.isFinite(producer.deliveryFee) ||
            producer.deliveryFee < 0
          )
        ) {
          return []
        }

        while (
          orders.some((o) => o.id === `AQ-${seq}`) ||
          created.some((o) => o.id === `AQ-${seq}`)
        ) {
          seq++
        }

        const newOrder: Order = {
          id: `AQ-${seq++}`,

          buyerId: registeredUser.id,
          buyerName: registeredUser.name,
          buyerType: registeredUser.buyerType,

          producerId,

          date: new Date().toISOString(),

          items: items.map((item) => {
            const product = products.find(
              (p) => p.id === item.productId
            )!

            return {
              productId: product.id,
              name: product.name,
              unit: product.unit,
              qty: item.qty,
              unitPrice: getUnitPrice(
                product,
                item.qty
              ),
            }
          }),

          fulfillment: mode,

          deliveryFee:
            mode === 'delivery'
              ? producer.deliveryFee
              : 0,

          address:
            mode === 'delivery'
              ? address.trim()
              : producer.pickupAddress,

          // Coordenadas guardadas para el seguimiento del pedido.
          producerLocation: producer.location,
          destinationLocation:
            mode === 'delivery'
              ? destinationLocation
              : producer.location,

          // TODOS LOS PEDIDOS COMIENZAN PENDIENTES

          status: 'pendiente',

          // MÉTODO Y ESTADO DEL PAGO

          paymentMethod,

          paid: paymentMethod !== 'efectivo',

          settled: false,
        }

        created.push(newOrder)
      }

      if (created.length === 0) return []

      // DESCONTAR INVENTARIO

      setProducts((prev) =>
        prev.map((product) => {
          const item = cart.find(
            (c) => c.productId === product.id
          )

          return item
            ? {
                ...product,
                stock: Math.max(
                  0,
                  product.stock - item.qty
                ),
              }
            : product
        })
      )

      // GUARDAR PEDIDOS

      setOrders((prev) => [
        ...created,
        ...prev,
      ])

      // LIMPIAR CARRITO

      setCart([])
      setFulfillmentState({})

      return created.map((order) => order.id)
    },
    [
      authReady,
      storageReady,
      cart,
      products,
      orders,
      fulfillment,
      currentUser,
    ]
  )

  // ACTUALIZAR ESTADO DEL PEDIDO

  const cancelOrder = useCallback(
    (id: string): boolean => {
      if (
        !currentUser ||
        currentUser.role !== 'comprador'
      ) {
        return false
      }

      const registeredUser = getUsers().find(
        (user) => user.id === currentUser.id
      )

      if (
        !registeredUser?.active ||
        registeredUser.role !== 'comprador'
      ) {
        return false
      }

      const order = orders.find(
        (item) => item.id === id
      )

      // Solo el propietario puede cancelar
      // y únicamente mientras esté pendiente.

      if (
        !order ||
        order.buyerId !== currentUser.id ||
        order.status !== 'pendiente'
      ) {
        return false
      }

      // Devolver los productos al inventario.

      setProducts((previous) =>
        previous.map((product) => {
          const item = order.items.find(
            (i) => i.productId === product.id
          )

          return item
            ? {
                ...product,
                stock: product.stock + item.qty,
              }
            : product
        })
      )

      // Actualizar el pedido.

      setOrders((previous) =>
        previous.map((item) =>
          item.id === id &&
          item.buyerId === currentUser.id &&
          item.status === 'pendiente'
            ? {
                ...item,
                status: 'cancelado',
                paid: false,
                settled: false,
              }
            : item
        )
      )

      return true
    },
    [currentUser, orders]
  )

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {

      if (
        !currentUser ||
        currentUser.role !== 'productor'
      ) {
        return
      }

      const registeredUser = getUsers().find(
        (u) => u.id === currentUser.id
      )

      if (
        !registeredUser?.active ||
        registeredUser.role !== 'productor'
      ) {
        return
      }

      const order = orders.find(
        (o) => o.id === id
      )

      if (
        !order ||
        order.producerId !== currentUser.id ||
        order.status === 'entregado' ||
        order.status === 'cancelado'
      ) {
        return
      }

      const flow = getStatusFlow(order.fulfillment)

      const currentIndex = flow.indexOf(
        order.status
      )

      // SOLO PERMITIR AVANZAR AL SIGUIENTE ESTADO

      if (status === 'cancelado') {
        if (order.status !== 'pendiente') return
      } else if (
        currentIndex < 0 ||
        flow[currentIndex + 1] !== status
      ) {
        return
      }

      // CONFIRMAR EL EFECTIVO ANTES DE FINALIZAR

      if (
        status === 'entregado' &&
        order.paymentMethod === 'efectivo' &&
        !order.paid
      ) {
        return
      }

      // DEVOLVER INVENTARIO SI SE CANCELA

      if (status === 'cancelado') {
        setProducts((prev) =>
          prev.map((product) => {
            const item = order.items.find(
              (i) => i.productId === product.id
            )

            return item
              ? {
                  ...product,
                  stock: product.stock + item.qty,
                }
              : product
          })
        )
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status,
                paid:
                  status === 'cancelado'
                    ? false
                    : o.paid,
              }
            : o
        )
      )
    },
    [currentUser, orders]
  )

  // CONFIRMAR RECEPCIÓN DEL PAGO EN EFECTIVO

  const confirmOrderPayment = useCallback(
    (id: string) => {

      if (
        !currentUser ||
        currentUser.role !== 'productor'
      ) {
        return
      }

      const registeredUser = getUsers().find(
        (u) => u.id === currentUser.id
      )

      if (
        !registeredUser?.active ||
        registeredUser.role !== 'productor'
      ) {
        return
      }

      setOrders((prev) =>
        prev.map((order) => {

          if (
            order.id !== id ||
            order.producerId !== currentUser.id ||
            order.paymentMethod !== 'efectivo' ||
            order.paid ||
            ![
              'en_camino',
              'listo_recoger',
              'entregado',
            ].includes(order.status)
          ) {
            return order
          }

          return {
            ...order,
            paid: true,
          }
        })
      )
    },
    [currentUser]
  )

  // LIQUIDACIONES

  const settleOrders = useCallback(
    (ids: string[]) => {

      if (
        !currentUser ||
        currentUser.role !== 'admin'
      ) {
        return
      }

      const registeredUser = getUsers().find(
        (u) => u.id === currentUser.id
      )

      if (
        !registeredUser?.active ||
        registeredUser.role !== 'admin'
      ) {
        return
      }

      setOrders((prev) =>
        prev.map((order) =>
          ids.includes(order.id) &&
          order.status === 'entregado' &&
          order.paid
            ? {
                ...order,
                settled: true,
              }
            : order
        )
      )
    },
    [currentUser]
  )

  // INFORMACIÓN DISPONIBLE EN LA APLICACIÓN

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
      cartSummary,
      addToCart,
      setCartQty,
      removeFromCart,
      fulfillment,
      setFulfillment,
      orders,
      placeOrders,
      updateOrderStatus,
      cancelOrder,
      confirmOrderPayment,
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
      cartSummary,
      addToCart,
      setCartQty,
      removeFromCart,
      fulfillment,
      setFulfillment,
      orders,
      placeOrders,
      updateOrderStatus,
      cancelOrder,
      confirmOrderPayment,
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