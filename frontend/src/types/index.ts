export interface Category {
  id: number
  name: string
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  category: Category
  images: ProductImage[]
}

export interface ProductImage {
  id: number
  url: string
}

export interface LineItemProduct {
  id: number
  name: string
  price: number
  mainImageUrl: string | null
}

export interface CartItem {
  product: LineItemProduct
  quantity: number
  totalPrice: number
}

export interface Cart {
  id: string
  items: CartItem[]
  totalPrice: number
}

export interface OrderItem {
  product: LineItemProduct
  quantity: number
  totalPrice: number
}

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELED'

export interface Order {
  id: number
  status: OrderStatus
  createdAt: string
  items: OrderItem[]
  totalPrice: number
  customerName: string
  customerEmail: string
}

export interface User {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
}

export interface StoreSettings {
  storeName: string | null
  tagline: string | null
  logoUrl: string | null
  faviconUrl: string | null
  primaryColor: string | null
  secondaryColor: string | null
  accentColor: string | null
  backgroundColor: string | null
  textColor: string | null
  fontFamily: string | null
  heroTitle: string | null
  heroSubtitle: string | null
  heroImageUrl: string | null
  aboutText: string | null
  footerText: string | null
  contactEmail: string | null
  contactPhone: string | null
  instagramUrl: string | null
  twitterUrl: string | null
  facebookUrl: string | null
  currency: string | null
  currencySymbol: string | null
}
