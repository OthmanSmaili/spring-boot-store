import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getSettings } from '../api/settings'

export function useSettings() {
  const query = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (!query.data) return
    const s = query.data
    const root = document.documentElement
    if (s.primaryColor) root.style.setProperty('--color-primary', s.primaryColor)
    if (s.secondaryColor) root.style.setProperty('--color-secondary', s.secondaryColor)
    if (s.accentColor) root.style.setProperty('--color-accent', s.accentColor)
    if (s.backgroundColor) root.style.setProperty('--color-background', s.backgroundColor)
    if (s.textColor) root.style.setProperty('--color-text', s.textColor)
    if (s.fontFamily) root.style.setProperty('--font-family', s.fontFamily)
    if (s.storeName) document.title = s.storeName
  }, [query.data])

  return query
}
