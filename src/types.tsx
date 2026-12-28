export type Role =
  | 'CUSTOMER'
  | 'RESTAURANT_OWNER'
  | 'DELIVERY_PARTNER'
  | 'ADMIN'

export interface User {
  id: number
  email: string
  fullName: string
  phone?: string | null
  role: Role
  active?: boolean
  createdAt?: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface Restaurant {
  id: number
  ownerId: number
  name: string
  cuisine?: string
  address?: string
  open: boolean
  imageUrl?: string
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
  distanceKm?: number
}

export interface Category {
  id: number
  name: string
}

export interface AppNotification {
  id: string
  type: string
  title: string
  body: string
  read: boolean
  createdAt: string
}

export interface MenuItem {
  id: number
  restaurantId?: number
  name: string
  description?: string
  price: number
  quantity: number
  quantityUnit: 'SERVING' | 'PIECE' | 'G' | 'KG' | 'ML' | 'L'
  available: boolean
  category?: string
  imageUrl?: string
}

export interface CartItem {
  restaurantId: number
  menuItemId: number
  name: string
  unitPrice: number
  quantity: number
}

export interface Cart {
  restaurantId: number | null
  items: CartItem[]
  subtotal: number
}

export type OrderStatus =
  | 'PENDING'
  | 'INVENTORY_RESERVED'
  | 'PAYMENT_PENDING'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'

export interface Order {
  id: string
  customerId: number
  restaurantId: number
  status: OrderStatus
  total: number
  deliveryAddress: string
  cancelReason?: string
  createdAt: string
  items: {
    menuItemId: number
    name: string
    unitPrice: number
    quantity: number
  }[]
}

export interface Tracking {
  orderId: string
  current: OrderStatus
  timeline: {
    status: OrderStatus
    note?: string
    at: string
  }[]
}

export interface Payment {
  id: string
  orderId: string
  amount: number
  status: string
}

export interface Delivery {
  id: number
  orderId: string
  status: string
  pickupAddress?: string
  dropAddress?: string
  createdAt?: string
}
