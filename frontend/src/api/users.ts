import client from './client'
import type { User } from '../types'

export const register = (name: string, email: string, password: string) =>
  client.post<User>('/users', { name, email, password }).then((r) => r.data)

export const getUser = (id: number) =>
  client.get<User>(`/users/${id}`).then((r) => r.data)

export const getAllUsers = () => client.get<User[]>('/users').then((r) => r.data)

export const deleteUser = (id: number) => client.delete(`/users/${id}`)
