import { useMemo } from 'react'
import type { Category, Product } from '../types'

// Storefront shows only categories that currently have products.
export function useProductCategories(products: Product[] | undefined): Category[] {
  return useMemo(() => {
    const byId = new Map((products ?? []).map((p) => [p.category.id, p.category]))
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [products])
}
