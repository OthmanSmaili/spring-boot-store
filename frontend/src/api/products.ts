import client from './client'
import type { Product } from '../types'

export const getProducts = (categoryId?: number) =>
  client
    .get<Product[]>('/products', { params: categoryId ? { categoryId } : {} })
    .then((r) => r.data)

export const getProduct = (id: number) =>
  client.get<Product>(`/products/${id}`).then((r) => r.data)

export const createProduct = (data: {
  name: string
  description: string
  price: number
  categoryId: number
}) =>
  client
    .post<Product>('/products', { ...data, category: { id: data.categoryId } })
    .then((r) => r.data)

export const updateProduct = (
  id: number,
  data: Partial<{ name: string; description: string; price: number; categoryId: number }>
) =>
  client
    .put<Product>(`/products/${id}`, {
      ...data,
      ...(data.categoryId ? { category: { id: data.categoryId } } : {}),
    })
    .then((r) => r.data)

export const deleteProduct = (id: number) => client.delete(`/products/${id}`)
