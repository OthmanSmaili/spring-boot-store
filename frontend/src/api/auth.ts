import client from './client'
import type { User } from '../types'

// The login endpoint only returns a token, so fetch the profile with it explicitly
// (without touching shared client defaults, which would outlive a logout).
export const login = async (email: string, password: string) => {
  const { data } = await client.post<{ token: string }>('/auth/login', {
    email: email.trim().toLowerCase(),
    password,
  })
  const { data: user } = await client.get<User>('/auth/me', {
    headers: { Authorization: `Bearer ${data.token}` },
  })
  return { token: data.token, user }
}
