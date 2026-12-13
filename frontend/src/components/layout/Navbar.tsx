import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShoppingCart, Menu, X, ChevronDown, User } from 'lucide-react'
import { useSettings } from '../../hooks/useSettings'
import { useCart } from '../../hooks/useCart'
import { useAuthStore } from '../../store/authStore'

export default function Navbar() {
  const { data: settings } = useSettings()
  const { itemCount } = useCart()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`)
      setMobileOpen(false)
    }
  }

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt={settings.storeName ?? 'Store'} className="h-8 w-auto" />
          ) : (
            <span className="text-xl font-bold text-[var(--color-primary)]">
              {settings?.storeName ?? 'Store'}
            </span>
          )}
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden flex-1 sm:block">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full max-w-md rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </form>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3">
          {/* Cart */}
          <Link to="/cart" className="relative p-2 text-gray-600 hover:text-[var(--color-primary)]">
            <ShoppingCart size={22} />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>

          {/* Auth */}
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="hidden items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:flex"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                  {user.name[0].toUpperCase()}
                </span>
                {user.name.split(' ')[0]}
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                  <Link
                    to="/account"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <User size={14} /> Account
                  </Link>
                  <Link
                    to="/account/orders"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Orders
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--color-primary)] hover:bg-gray-50"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <hr className="my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden gap-2 sm:flex">
              <NavLink
                to="/login"
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                Register
              </NavLink>
            </div>
          )}

          {/* Mobile burger */}
          <button
            className="p-2 text-gray-600 sm:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 sm:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </form>
          <div className="flex flex-col gap-2">
            <Link to="/products" className="py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Products</Link>
            <Link to="/cart" className="py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Cart ({itemCount})</Link>
            {user ? (
              <>
                <Link to="/account" className="py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Account</Link>
                <Link to="/account/orders" className="py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Orders</Link>
                {user.role === 'ADMIN' && <Link to="/admin" className="py-2 text-[var(--color-primary)]" onClick={() => setMobileOpen(false)}>Admin</Link>}
                <button onClick={handleLogout} className="py-2 text-left text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="py-2 text-gray-700" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="py-2 text-[var(--color-primary)]" onClick={() => setMobileOpen(false)}>Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
