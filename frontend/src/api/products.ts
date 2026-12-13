import client from './client'
import type { Category, Product, ProductImage } from '../types'

export interface ProductInput {
  name: string
  description: string
  price: number
  categoryId: number
}

const toBody = ({ categoryId, ...rest }: ProductInput) => ({ ...rest, category: { id: categoryId } })

export const getProducts = () => client.get<Product[]>('/products').then((r) => r.data)

export const getProduct = (id: number) =>
  client.get<Product>(`/products/${id}`).then((r) => r.data)

export const createProduct = (data: ProductInput) =>
  client.post<Product>('/products', toBody(data)).then((r) => r.data)

export const updateProduct = (id: number, data: ProductInput) =>
  client.put<Product>(`/products/${id}`, toBody(data)).then((r) => r.data)

export const deleteProduct = (id: number) => client.delete(`/products/${id}`)

export const getCategories = () => client.get<Category[]>('/categories').then((r) => r.data)

export const createCategory = (name: string) =>
  client.post<Category>('/categories', { name }).then((r) => r.data)

export const uploadProductImage = (productId: number, image: Blob, filename: string) => {
  const form = new FormData()
  form.append('file', image, filename)
  return client.post<ProductImage>(`/products/${productId}/images`, form).then((r) => r.data)
}

export const deleteProductImage = (productId: number, imageId: number) =>
  client.delete(`/products/${productId}/images/${imageId}`)

export const reorderProductImages = (productId: number, imageIds: number[]) =>
  client.put<ProductImage[]>(`/products/${productId}/images/order`, imageIds).then((r) => r.data)
