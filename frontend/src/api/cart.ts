import client from './client'
import type { Cart, CartItem } from '../types'

export const createCart = () => client.post<Cart>('/carts').then((r) => r.data)

export const getCart = (cartId: string) =>
  client.get<Cart>(`/carts/${cartId}`).then((r) => r.data)

export const addToCart = (cartId: string, productId: number) =>
  client.post<CartItem>(`/carts/${cartId}/items`, { productId }).then((r) => r.data)

export const updateCartItem = (cartId: string, productId: number, quantity: number) =>
  client.put<CartItem>(`/carts/${cartId}/items/${productId}`, { quantity }).then((r) => r.data)

export const removeCartItem = (cartId: string, productId: number) =>
  client.delete(`/carts/${cartId}/items/${productId}`)

export const clearCart = (cartId: string) => client.delete(`/carts/${cartId}/items`)
