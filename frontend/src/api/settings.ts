import client from './client'
import type { StoreSettings } from '../types'

export const getSettings = () =>
  client.get<StoreSettings>('/settings').then((r) => r.data)

export const updateSettings = (data: Partial<StoreSettings>) =>
  client.patch<StoreSettings>('/admin/settings', data).then((r) => r.data)
