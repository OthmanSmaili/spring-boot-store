import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useCartStore } from '../store/cartStore'
import { createCart, getCart, addToCart, updateCartItem, removeCartItem } from '../api/cart'

const isNotFound = (e: unknown) => isAxiosError(e) && e.response?.status === 404

// Shared across hook instances so two quick "Add to cart" clicks don't create two carts.
let pendingCartId: Promise<string> | null = null

function ensureCartId(): Promise<string> {
  const { cartId, setCartId } = useCartStore.getState()
  if (cartId) return Promise.resolve(cartId)
  pendingCartId ??= createCart()
    .then((cart) => {
      setCartId(cart.id)
      return cart.id
    })
    .finally(() => {
      pendingCartId = null
    })
  return pendingCartId
}

export function useCart() {
  const cartId = useCartStore((s) => s.cartId)
  const queryClient = useQueryClient()

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart', cartId],
    queryFn: async () => {
      try {
        return await getCart(cartId!)
      } catch (e) {
        // A stored cart id can outlive its cart (e.g. database reset); forget it and start fresh.
        if (isNotFound(e)) {
          useCartStore.getState().clearCartId()
          return null
        }
        throw e
      }
    },
    enabled: !!cartId,
  })

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const refresh = (id: string) => queryClient.invalidateQueries({ queryKey: ['cart', id] })

  // The API adds one unit per call, so set larger quantities with a single follow-up update.
  const addItem = async (productId: number, quantity = 1) => {
    let id = await ensureCartId()
    let item
    try {
      item = await addToCart(id, productId)
    } catch (e) {
      if (!isNotFound(e)) throw e
      useCartStore.getState().clearCartId()
      id = await ensureCartId()
      item = await addToCart(id, productId)
    }
    if (quantity > 1) await updateCartItem(id, productId, item.quantity + quantity - 1)
    await refresh(id)
  }

  const updateItem = async (productId: number, quantity: number) => {
    if (!cartId) return
    await updateCartItem(cartId, productId, quantity)
    await refresh(cartId)
  }

  const removeItem = async (productId: number) => {
    if (!cartId) return
    await removeCartItem(cartId, productId)
    await refresh(cartId)
  }

  return { cart, isLoading, addItem, updateItem, removeItem, itemCount }
}
