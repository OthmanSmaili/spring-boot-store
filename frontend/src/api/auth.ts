import client from './client'
import type { LoginResponse, User } from '../types'

// Backend returns {token} — we fetch /auth/me to get the user object
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const { data } = await client.post<{ token: string }>('/auth/login', { email, password })
  // Temporarily set the token so the /auth/me call is authenticated
  client.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
  const user = await getMe()
  return { accessToken: data.token, user }
}

export const refresh = () =>
  client.post<{ token: string }>('/auth/refresh').then((r) => ({ accessToken: r.data.token }))

export const getMe = () =>
  client.get<User>('/auth/me').then((r) => r.data)
