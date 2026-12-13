import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api/products'
import { useSettings } from '../hooks/useSettings'
import { useProductCategories } from '../hooks/useProductCategories'
import ProductGrid from '../components/product/ProductGrid'
import Button from '../components/ui/Button'

export default function Home() {
  const { data: settings } = useSettings()
  const { data: products, isLoading } = useQuery({ queryKey: ['products'], queryFn: getProducts })
  const categories = useProductCategories(products)
  const featured = (products ?? []).slice(0, 8)

  // JSON.stringify yields a quoted, escaped CSS string so the URL can't break out of url().
  const heroStyle = settings?.heroImageUrl
    ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url(${JSON.stringify(settings.heroImageUrl)})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: `linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)` }

  return (
    <div>
      {/* Hero */}
      <section className="flex min-h-[500px] flex-col items-center justify-center px-4 py-20 text-center text-white" style={heroStyle}>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
          {settings?.heroTitle ?? 'Welcome to Our Store'}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/80">
          {settings?.heroSubtitle ?? 'Discover our curated selection of quality products'}
        </p>
        <div className="mt-8">
          <Link to="/products">
            <Button size="lg" className="bg-white !text-[var(--color-primary)] hover:!bg-gray-100 hover:!opacity-100">
              Shop Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Shop by Category</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="shrink-0 rounded-full border border-gray-200 bg-white px-5 py-2 text-sm font-medium text-gray-700 shadow-sm hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-sm font-medium text-[var(--color-primary)] hover:underline">
            View all →
          </Link>
        </div>
        <ProductGrid products={featured} isLoading={isLoading} />
      </section>
    </div>
  )
}
