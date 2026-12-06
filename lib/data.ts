
export const COMMISSION_RATE = 0.05

export type Role = 'comprador' | 'productor' | 'admin'
export type BuyerType = 'individual' | 'comercial'
export type Fulfillment = 'delivery' | 'pickup'

// MÉTODOS DE PAGO

export type PaymentMethod =
  | 'efectivo'
  | 'transferencia'
  | 'tarjeta'

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  efectivo: 'Pago en efectivo',
  transferencia: 'Transferencia bancaria',
  tarjeta: 'Tarjeta de crédito o débito',
}

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'preparando'
  | 'en_camino'
  | 'listo_recoger'
  | 'entregado'
  | 'cancelado'

export type Category = {
  id: string
  name: string
}

export const categories: Category[] = [
  { id: 'vegetales', name: 'Vegetales' },
  { id: 'frutas', name: 'Frutas' },
  { id: 'viveres', name: 'Víveres' },
  { id: 'granos', name: 'Granos y café' },
  { id: 'hojas', name: 'Hojas verdes' },
]

export const provinces = [
  'La Vega',
  'Santiago',
  'Peravia',
  'San Juan',
  'Espaillat',
  'Monte Plata',
  'Azua',
  'Barahona',
  'Santo Domingo',
]
export type GeoPoint = {
  latitude: number
  longitude: number
}

export type Producer = {
  id: string
  name: string
  owner: string
  province: string
  town: string
  rating: number
  sales: number
  joined: string
  offersDelivery: boolean
  deliveryFee: number
  offersPickup: boolean
  pickupAddress: string
  bio: string

  // Ubicación geográfica de la finca
  location?: GeoPoint
}

export const producers: Producer[] = [
  {
    id: 'p1',
    name: 'Finca Los Pinos',
    owner: 'Ramón Peralta',
    province: 'La Vega',
    town: 'Constanza',
    rating: 4.8,
    sales: 312,
    joined: '2025-03-14',
    offersDelivery: true,
    deliveryFee: 350,
    offersPickup: true,
    pickupAddress: 'Carretera Constanza–El Valle, Km 4',
    bio: 'Vegetales de altura cultivados a 1,200 metros sobre el nivel del mar.',
  },
  {
    id: 'p2',
    name: 'Agro Cibao Verde',
    owner: 'Luisa Fernández',
    province: 'Espaillat',
    town: 'Moca',
    rating: 4.6,
    sales: 198,
    joined: '2025-05-02',
    offersDelivery: true,
    deliveryFee: 250,
    offersPickup: false,
    pickupAddress: '',
    bio: 'Víveres y frutas tropicales del corazón del Cibao.',
  },
  {
    id: 'p3',
    name: 'Mangos del Sur',
    owner: 'Héctor Báez',
    province: 'Peravia',
    town: 'Baní',
    rating: 4.9,
    sales: 421,
    joined: '2025-01-20',
    offersDelivery: false,
    deliveryFee: 0,
    offersPickup: true,
    pickupAddress: 'Calle Duarte #18, Baní',
    bio: 'Productores del famoso mango banilejo desde 1987.',
  },
  {
    id: 'p4',
    name: 'Café Montaña Alta',
    owner: 'Ana Taveras',
    province: 'La Vega',
    town: 'Jarabacoa',
    rating: 4.7,
    sales: 156,
    joined: '2025-07-11',
    offersDelivery: true,
    deliveryFee: 300,
    offersPickup: true,
    pickupAddress: 'Paso Alto, Jarabacoa',
    bio: 'Café de especialidad tostado artesanalmente en la cordillera.',
  },
]

export type WholesaleTier = {
  minQty: number
  price: number
}

export type Product = {
  id: string
  name: string
  categoryId: string
  producerId: string
  image: string
  unit: string
  price: number
  wholesale: WholesaleTier | null
  stock: number
  description: string
  harvest: string
  active: boolean
}

export const initialProducts: Product[] = [
  {
    id: 'tomate-bugalu',
    name: 'Tomate Bugalú',
    categoryId: 'vegetales',
    producerId: 'p1',
    image: '/images/tomate.png',
    unit: 'lb',
    price: 45,
    wholesale: { minQty: 50, price: 32 },
    stock: 820,
    description:
      'Tomate de ensalada firme y jugoso, cosechado en su punto. Ideal para restaurantes y colmados.',
    harvest: '2026-11-27',
    active: true,
  },
  {
    id: 'aji-morron',
    name: 'Ají morrón mixto',
    categoryId: 'vegetales',
    producerId: 'p1',
    image: '/images/aji.png',
    unit: 'lb',
    price: 85,
    wholesale: { minQty: 30, price: 64 },
    stock: 240,
    description:
      'Ajíes rojos, verdes y amarillos de invernadero, color intenso y pulpa gruesa.',
    harvest: '2026-11-28',
    active: true,
  },
  {
    id: 'lechuga-repollada',
    name: 'Lechuga repollada',
    categoryId: 'hojas',
    producerId: 'p1',
    image: '/images/lechuga.png',
    unit: 'unidad',
    price: 60,
    wholesale: { minQty: 40, price: 42 },
    stock: 18,
    description:
      'Lechuga fresca y crujiente de Constanza, lavada y lista para la venta.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'cebolla-roja',
    name: 'Cebolla roja',
    categoryId: 'vegetales',
    producerId: 'p1',
    image: '/images/cebolla.png',
    unit: 'lb',
    price: 55,
    wholesale: { minQty: 100, price: 38 },
    stock: 1500,
    description:
      'Cebolla roja de bulbo mediano, curada para mayor duración en almacén.',
    harvest: '2026-11-15',
    active: false,
  },
  {
    id: 'aguacate-semil',
    name: 'Aguacate Semil 34',
    categoryId: 'frutas',
    producerId: 'p2',
    image: '/images/aguacate.png',
    unit: 'unidad',
    price: 75,
    wholesale: { minQty: 100, price: 52 },
    stock: 640,
    description:
      'Aguacate dominicano de pulpa cremosa y gran tamaño. Se vende por unidad.',
    harvest: '2026-11-26',
    active: true,
  },
  {
    id: 'platano-barahonero',
    name: 'Plátano barahonero',
    categoryId: 'viveres',
    producerId: 'p2',
    image: '/images/platano.png',
    unit: 'unidad',
    price: 18,
    wholesale: { minQty: 200, price: 12 },
    stock: 3200,
    description:
      'Plátano verde de primera, perfecto para mangú y tostones.',
    harvest: '2026-11-25',
    active: true,
  },
  {
    id: 'yuca-blanca',
    name: 'Yuca blanca',
    categoryId: 'viveres',
    producerId: 'p2',
    image: '/images/yuca.png',
    unit: 'lb',
    price: 30,
    wholesale: { minQty: 100, price: 21 },
    stock: 900,
    description:
      'Yuca recién arrancada, suave al cocinar y sin fibra.',
    harvest: '2026-11-28',
    active: true,
  },
  {
    id: 'mango-banilejo',
    name: 'Mango banilejo',
    categoryId: 'frutas',
    producerId: 'p3',
    image: '/images/mango.png',
    unit: 'unidad',
    price: 35,
    wholesale: { minQty: 150, price: 24 },
    stock: 1100,
    description:
      'Mango con denominación de origen, dulce y sin fibra. Temporada limitada.',
    harvest: '2026-11-24',
    active: true,
  },
  {
    id: 'cafe-tostado',
    name: 'Café tostado en grano',
    categoryId: 'granos',
    producerId: 'p4',
    image: '/images/cafe.png',
    unit: 'lb',
    price: 520,
    wholesale: { minQty: 25, price: 410 },
    stock: 160,
    description:
      'Café arábica tueste medio con notas de chocolate y caña. Cultivado bajo sombra.',
    harvest: '2026-10-30',
    active: true,
  },
  {
    id: 'arroz',
    name: 'Arroz blanco',
    categoryId: 'granos',
    producerId: 'p4',
    image: '/images/arroz.jpg',
    unit: 'lb',
    price: 45,
    wholesale: { minQty: 25, price: 34 },
    stock: 300,
    description: 'Granos de arroz blanco para consumo diario.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'habichuelas',
    name: 'Habichuelas rojas',
    categoryId: 'granos',
    producerId: 'p4',
    image: '/images/habichuelas.jpg',
    unit: 'lb',
    price: 85,
    wholesale: { minQty: 25, price: 65 },
    stock: 300,
    description: 'Habichuelas rojas secas seleccionadas.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'maiz',
    name: 'Maíz amarillo',
    categoryId: 'granos',
    producerId: 'p2',
    image: '/images/maiz.jpg',
    unit: 'lb',
    price: 40,
    wholesale: { minQty: 25, price: 29 },
    stock: 300,
    description: 'Maíz amarillo en grano seco.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'guandules',
    name: 'Guandules secos',
    categoryId: 'granos',
    producerId: 'p2',
    image: '/images/guandules.jpg',
    unit: 'lb',
    price: 95,
    wholesale: { minQty: 25, price: 72 },
    stock: 300,
    description: 'Guandules seleccionados para cocinar.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'zanahoria',
    name: 'Zanahoria',
    categoryId: 'vegetales',
    producerId: 'p1',
    image: '/images/zanahoria.jpg',
    unit: 'lb',
    price: 48,
    wholesale: { minQty: 25, price: 35 },
    stock: 300,
    description: 'Zanahorias frescas de cosecha.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'batata',
    name: 'Batata',
    categoryId: 'viveres',
    producerId: 'p2',
    image: '/images/batata.jpg',
    unit: 'lb',
    price: 35,
    wholesale: { minQty: 25, price: 25 },
    stock: 300,
    description: 'Batata fresca de pulpa clara.',
    harvest: '2026-11-29',
    active: true,
  },
  {
    id: 'pina',
    name: 'Piña',
    categoryId: 'frutas',
    producerId: 'p3',
    image: '/images/pina.jpg',
    unit: 'unidad',
    price: 90,
    wholesale: { minQty: 25, price: 65 },
    stock: 300,
    description: 'Piña tropical dulce y fresca.',
    harvest: '2026-11-29',
    active: true,
  },
]

// PEDIDOS

export type OrderItem = {
  productId: string
  name: string
  unit: string
  qty: number
  unitPrice: number
}

export type Order = {
  id: string
  buyerId: string
  buyerName: string
  buyerType: BuyerType
  producerId: string
  date: string
  items: OrderItem[]
  fulfillment: Fulfillment
  deliveryFee: number
  address: string
  status: OrderStatus
  paymentMethod?: PaymentMethod
  paid: boolean
  settled: boolean

  // Ubicación de origen: finca del productor
  producerLocation?: GeoPoint

  // Ubicación de destino: dirección del comprador
  destinationLocation?: GeoPoint
}

export const initialOrders: Order[] = [
  {
    id: 'AQ-10482',
    buyerId: 'u1',
    buyerName: 'María Rodríguez',
    buyerType: 'individual',
    producerId: 'p1',
    date: '2026-11-29T10:24:00',
    items: [
      {
        productId: 'tomate-bugalu',
        name: 'Tomate Bugalú',
        unit: 'lb',
        qty: 10,
        unitPrice: 45,
      },
      {
        productId: 'aji-morron',
        name: 'Ají morrón mixto',
        unit: 'lb',
        qty: 4,
        unitPrice: 85,
      },
    ],
    fulfillment: 'delivery',
    deliveryFee: 350,
    address: 'Calle El Conde #45, Zona Colonial, Santo Domingo',
    status: 'en_camino',
    paid: true,
    settled: false,
  },
  {
    id: 'AQ-10477',
    buyerId: 'u1',
    buyerName: 'María Rodríguez',
    buyerType: 'individual',
    producerId: 'p3',
    date: '2026-11-25T16:02:00',
    items: [
      {
        productId: 'mango-banilejo',
        name: 'Mango banilejo',
        unit: 'unidad',
        qty: 24,
        unitPrice: 35,
      },
    ],
    fulfillment: 'pickup',
    deliveryFee: 0,
    address: 'Calle Duarte #18, Baní',
    status: 'entregado',
    paid: true,
    settled: true,
  },
  {
    id: 'AQ-10490',
    buyerId: 'u2',
    buyerName: 'Restaurante El Conuco',
    buyerType: 'comercial',
    producerId: 'p1',
    date: '2026-11-30T08:15:00',
    items: [
      {
        productId: 'tomate-bugalu',
        name: 'Tomate Bugalú',
        unit: 'lb',
        qty: 80,
        unitPrice: 32,
      },
      {
        productId: 'lechuga-repollada',
        name: 'Lechuga repollada',
        unit: 'unidad',
        qty: 40,
        unitPrice: 42,
      },
    ],
    fulfillment: 'delivery',
    deliveryFee: 350,
    address: 'Av. Abraham Lincoln #902, Santo Domingo',
    status: 'pendiente',
    paid: true,
    settled: false,
  },
  {
    id: 'AQ-10488',
    buyerId: 'u3',
    buyerName: 'Colmado La Esquina',
    buyerType: 'comercial',
    producerId: 'p1',
    date: '2026-11-29T14:40:00',
    items: [
      {
        productId: 'aji-morron',
        name: 'Ají morrón mixto',
        unit: 'lb',
        qty: 30,
        unitPrice: 64,
      },
    ],
    fulfillment: 'pickup',
    deliveryFee: 0,
    address: 'Carretera Constanza–El Valle, Km 4',
    status: 'preparando',
    paid: true,
    settled: false,
  },
  {
    id: 'AQ-10461',
    buyerId: 'u4',
    buyerName: 'Pedro Almonte',
    buyerType: 'individual',
    producerId: 'p1',
    date: '2026-11-20T11:10:00',
    items: [
      {
        productId: 'tomate-bugalu',
        name: 'Tomate Bugalú',
        unit: 'lb',
        qty: 15,
        unitPrice: 45,
      },
    ],
    fulfillment: 'delivery',
    deliveryFee: 350,
    address: 'Calle 5 #12, Ensanche Ozama, Santo Domingo Este',
    status: 'entregado',
    paid: true,
    settled: true,
  },
  {
    id: 'AQ-10455',
    buyerId: 'u2',
    buyerName: 'Restaurante El Conuco',
    buyerType: 'comercial',
    producerId: 'p1',
    date: '2026-11-18T09:30:00',
    items: [
      {
        productId: 'cebolla-roja',
        name: 'Cebolla roja',
        unit: 'lb',
        qty: 120,
        unitPrice: 38,
      },
    ],
    fulfillment: 'delivery',
    deliveryFee: 350,
    address: 'Av. Abraham Lincoln #902, Santo Domingo',
    status: 'entregado',
    paid: true,
    settled: false,
  },
  {
    id: 'AQ-10470',
    buyerId: 'u5',
    buyerName: 'Supermercado Bravo Express',
    buyerType: 'comercial',
    producerId: 'p2',
    date: '2026-11-23T13:00:00',
    items: [
      {
        productId: 'platano-barahonero',
        name: 'Plátano barahonero',
        unit: 'unidad',
        qty: 400,
        unitPrice: 12,
      },
      {
        productId: 'yuca-blanca',
        name: 'Yuca blanca',
        unit: 'lb',
        qty: 150,
        unitPrice: 21,
      },
    ],
    fulfillment: 'delivery',
    deliveryFee: 250,
    address: 'Av. Estrella Sadhalá, Santiago',
    status: 'entregado',
    paid: true,
    settled: false,
  },
  {
    id: 'AQ-10466',
    buyerId: 'u6',
    buyerName: 'Cafetería Doña Tita',
    buyerType: 'comercial',
    producerId: 'p4',
    date: '2026-11-22T10:00:00',
    items: [
      {
        productId: 'cafe-tostado',
        name: 'Café tostado en grano',
        unit: 'lb',
        qty: 30,
        unitPrice: 410,
      },
    ],
    fulfillment: 'pickup',
    deliveryFee: 0,
    address: 'Paso Alto, Jarabacoa',
    status: 'cancelado',
    paid: false,
    settled: false,
  },
]

// USUARIOS DE LA PLATAFORMA

export type PlatformUser = {
  id: string
  name: string
  email: string
  role: Role
  buyerType?: BuyerType
  province: string
  joined: string
  active: boolean
}

export const platformUsers: PlatformUser[] = [
  {
    id: 'u1',
    name: 'María Rodríguez',
    email: 'maria.rodriguez@correo.do',
    role: 'comprador',
    buyerType: 'individual',
    province: 'Santo Domingo',
    joined: '2025-08-02',
    active: true,
  },
  {
    id: 'u2',
    name: 'Restaurante El Conuco',
    email: 'compras@elconuco.do',
    role: 'comprador',
    buyerType: 'comercial',
    province: 'Santo Domingo',
    joined: '2025-04-18',
    active: true,
  },
  {
    id: 'u3',
    name: 'Colmado La Esquina',
    email: 'laesquina@correo.do',
    role: 'comprador',
    buyerType: 'comercial',
    province: 'La Vega',
    joined: '2025-09-10',
    active: true,
  },
  {
    id: 'u4',
    name: 'Pedro Almonte',
    email: 'pedro.almonte@correo.do',
    role: 'comprador',
    buyerType: 'individual',
    province: 'Santo Domingo',
    joined: '2025-10-01',
    active: false,
  },
  {
    id: 'u5',
    name: 'Supermercado Bravo Express',
    email: 'proveedores@bravo.do',
    role: 'comprador',
    buyerType: 'comercial',
    province: 'Santiago',
    joined: '2025-02-27',
    active: true,
  },
  {
    id: 'p1',
    name: 'Ramón Peralta · Finca Los Pinos',
    email: 'ramon@losPinos.do',
    role: 'productor',
    province: 'La Vega',
    joined: '2025-03-14',
    active: true,
  },
  {
    id: 'p2',
    name: 'Luisa Fernández · Agro Cibao Verde',
    email: 'luisa@cibaoverde.do',
    role: 'productor',
    province: 'Espaillat',
    joined: '2025-05-02',
    active: true,
  },
  {
    id: 'p3',
    name: 'Héctor Báez · Mangos del Sur',
    email: 'hector@mangosdelsur.do',
    role: 'productor',
    province: 'Peravia',
    joined: '2025-01-20',
    active: true,
  },
  {
    id: 'p4',
    name: 'Ana Taveras · Café Montaña Alta',
    email: 'ana@montanaalta.do',
    role: 'productor',
    province: 'La Vega',
    joined: '2025-07-11',
    active: true,
  },
]

// ESTADOS Y SEGUIMIENTO DE PEDIDOS

export const statusLabels: Record<OrderStatus, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  preparando: 'En preparación',
  en_camino: 'En camino',
  listo_recoger: 'Listo para recoger',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export function getStatusFlow(
  fulfillment: Fulfillment
): OrderStatus[] {
  return fulfillment === 'delivery'
    ? [
        'pendiente',
        'confirmado',
        'preparando',
        'en_camino',
        'entregado',
      ]
    : [
        'pendiente',
        'confirmado',
        'preparando',
        'listo_recoger',
        'entregado',
      ]
}

// PRODUCTORES REGISTRADOS

type RegisteredProducer = {
  id: string
  name: string
  role: Role
  province: string
  address: string
  joined: string
  active: boolean
}

export function getProducers(): Producer[] {
  const result = new Map<string, Producer>(
    producers.map((producer) => [
      producer.id,
      producer,
    ])
  )

  if (typeof window === 'undefined') {
    return Array.from(result.values())
  }

  try {
    const savedUsers = localStorage.getItem(
      'agroquisqueya-users-v1'
    )

    const users: RegisteredProducer[] =
      savedUsers ? JSON.parse(savedUsers) : []

    if (Array.isArray(users)) {
      for (const user of users) {
        if (user.role !== 'productor') continue

        if (!result.has(user.id)) {
          result.set(user.id, {
            id: user.id,
            name: user.name,
            owner: user.name,
            province: user.province,
            town: '',
            rating: 0,
            sales: 0,
            joined: user.joined,
            offersDelivery: false,
            deliveryFee: 0,
            offersPickup: Boolean(user.address?.trim()),
            pickupAddress: user.address || '',
            bio: '',
          })
        }
      }
    }

    const savedSettings = localStorage.getItem(
      'agroquisqueya-producers-v1'
    )

    const settings: Producer[] =
      savedSettings ? JSON.parse(savedSettings) : []

    if (Array.isArray(settings)) {
      for (const producer of settings) {
        if (result.has(producer.id)) {
          result.set(producer.id, {
            ...result.get(producer.id)!,
            ...producer,
          })
        }
      }
    }
  } catch (error) {
    console.error(
      'Error al recuperar los productores:',
      error
    )
  }

  return Array.from(result.values())
}

export function getProducer(
  id: string
): Producer | undefined {
  return getProducers().find(
    (producer) => producer.id === id
  )
}

// FUNCIONES DE PRODUCTOS Y PRECIOS

export function getCategoryName(id: string) {
  return categories.find((c) => c.id === id)?.name ?? id
}

export function getUnitPrice(
  product: Pick<Product, 'price' | 'wholesale'>,
  qty: number
) {
  if (
    product.wholesale &&
    qty >= product.wholesale.minQty
  ) {
    return product.wholesale.price
  }

  return product.price
}

// CÁLCULOS DE PEDIDOS Y COMISIONES

export function orderSubtotal(
  order: Pick<Order, 'items'>
) {
  return order.items.reduce(
    (sum, i) => sum + i.qty * i.unitPrice,
    0
  )
}

export function orderCommission(
  order: Pick<Order, 'items'>
) {
  return (
    Math.round(
      orderSubtotal(order) * COMMISSION_RATE * 100
    ) / 100
  )
}

export function orderTotal(
  order: Pick<Order, 'items' | 'deliveryFee'>
) {
  return orderSubtotal(order) + order.deliveryFee
}

// FORMATO DE MONEDA

const numberFmt = new Intl.NumberFormat('es-DO', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export function formatDOP(value: number) {
  return `RD$${numberFmt.format(value)}`
}

// FORMATO DE FECHAS

const dateFmt = new Intl.DateTimeFormat('es-DO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value: string) {
  return dateFmt.format(new Date(value))
}
