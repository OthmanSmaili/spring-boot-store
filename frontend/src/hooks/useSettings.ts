import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getSettings } from '../api/settings'
import type { StoreSettings } from '../types'

const THEME_VARS: [keyof StoreSettings, string][] = [
  ['primaryColor', '--color-primary'],
  ['secondaryColor', '--color-secondary'],
  ['accentColor', '--color-accent'],
  ['backgroundColor', '--color-background'],
  ['textColor', '--color-text'],
]

function upsertHeadLink(id: string, rel: string, href: string) {
  let link = document.getElementById(id) as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.id = id
    link.rel = rel
    document.head.appendChild(link)
  }
  if (link.href !== href) link.href = href
}

function applySettings(s: StoreSettings) {
  const root = document.documentElement.style
  for (const [key, cssVar] of THEME_VARS) {
    const value = s[key]
    if (value) root.setProperty(cssVar, value)
    else root.removeProperty(cssVar)
  }

  // Load only the selected font instead of every font the editor offers.
  const font = s.fontFamily || 'Inter'
  upsertHeadLink(
    'store-font',
    'stylesheet',
    `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`
  )
  root.setProperty('--font-family', `"${font}", sans-serif`)

  if (s.faviconUrl) upsertHeadLink('store-favicon', 'icon', s.faviconUrl)
  if (s.storeName) document.title = s.storeName
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    staleTime: 5 * 60 * 1000,
  })
}

// Mount once at the app root so the theme is applied exactly once per settings change.
export function useApplySettings() {
  const { data } = useSettings()
  useEffect(() => {
    if (data) applySettings(data)
  }, [data])
}
