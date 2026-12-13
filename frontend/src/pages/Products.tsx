import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api/products'
import ProductGrid from '../components/product/ProductGrid'

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'name-asc'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const searchParam = searchParams.get('search') ?? ''
  const [sort, setSort] = useState<SortKey>('default')

  const selectedCategory = categoryParam ? parseInt(categoryParam) : null

  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => getProducts(),
  })

  const categories = useMemo(
    () => Array.from(new Map((products ?? []).map((p) => [p.category.id, p.category])).values()),
    [products]
  )

  const filtered = useMemo(() => {
    let list = products ?? []
    if (selectedCategory) list = list.filter((p) => p.category.id === selectedCategory)
    if (searchParam) {
      const q = searchParam.toLowerCase()
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      )
    }
    if (sort === 'price-asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price))
    if (sort === 'price-desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price))
    if (sort === 'name-asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [products, selectedCategory, searchParam, sort])

  const setCategory = (id: number | null) => {
    const params = new URLSearchParams(searchParams)
    if (id) params.set('category', String(id))
    else params.delete('category')
    setSearchParams(params)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {searchParam && (
        <p className="mb-4 text-gray-600">
          Search results for "<strong>{searchParam}</strong>" — {filtered.length} items
        </p>
      )}

      {/* Mobile category chips */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
        <button
          onClick={() => setCategory(null)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
            !selectedCategory
              ? 'bg-[var(--color-primary)] text-white'
              : 'border border-gray-200 bg-white text-gray-700 hover:border-[var(--color-primary)]'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              selectedCategory === cat.id
                ? 'bg-[var(--color-primary)] text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:border-[var(--color-primary)]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden w-48 shrink-0 lg:block">
          <p className="mb-3 font-semibold text-gray-900">Categories</p>
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => setCategory(null)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                  !selectedCategory
                    ? 'bg-[var(--color-primary)] font-semibold text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                All Products
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  onClick={() => setCategory(cat.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                    selectedCategory === cat.id
                      ? 'bg-[var(--color-primary)] font-semibold text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">{filtered.length} products</p>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              <option value="default">Default</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="name-asc">Name: A → Z</option>
            </select>
          </div>
          <ProductGrid products={filtered} isLoading={isLoading} />
        </div>
      </div>
    </div>
  )
}
