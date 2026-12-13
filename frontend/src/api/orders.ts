import client from './client'
import type { Order } from '../types'

export const getOrders = () => client.get<Order[]>('/orders').then((r) => r.data)

export const getOrder = (id: number) =>
  client.get<Order>(`/orders/${id}`).then((r) => r.data)

export const getAllOrders = () => client.get<Order[]>('/admin/orders').then((r) => r.data)
