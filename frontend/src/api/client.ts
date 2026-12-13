import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/authStore'

const client = axios.create({ baseURL: '/api' })

client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// One in-flight refresh shared by every request that hits a 401 at the same time.
let refreshPromise: Promise<string> | null = null

const refreshAccessToken = () => {
  refreshPromise ??= axios
    .post<{ token: string }>('/api/auth/refresh')
    .then(({ data }) => {
      const { user, setAuth } = useAuthStore.getState()
      if (user) setAuth(data.token, user)
      return data.token
    })
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const isAuthCall = original?.url?.startsWith('/auth/login') || original?.url?.startsWith('/auth/refresh')
    const hadSession = !!useAuthStore.getState().token

    if (error.response?.status !== 401 || !original || original._retry || isAuthCall || !hadSession) {
      return Promise.reject(error)
    }

    original._retry = true
    try {
      const token = await refreshAccessToken()
      original.headers.Authorization = `Bearer ${token}`
      return client(original)
    } catch {
      useAuthStore.getState().logout()
      window.location.assign('/login')
      return Promise.reject(error)
    }
  }
)

// Backend errors come as {error: "..."} or as a {field: "message"} validation map.
export function apiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as AxiosError<Record<string, unknown>>)?.response?.data
  if (data && typeof data === 'object') {
    const msg = typeof data.error === 'string' ? data.error : Object.values(data).find((v) => typeof v === 'string')
    if (typeof msg === 'string') return msg
  }
  return fallback
}

export default client
