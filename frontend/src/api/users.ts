import client from './client'
import type { User } from '../types'

export const register = (name: string, email: string, password: string) =>
  client.post<User>('/users', { name, email, password }).then((r) => r.data)

export const getAllUsers = () => client.get<User[]>('/users').then((r) => r.data)

export const deleteUser = (id: number) => client.delete(`/users/${id}`)

export const changePassword = (id: number, oldPassword: string, newPassword: string) =>
  client.post(`/users/${id}/change-password`, { oldPassword, newPassword })
