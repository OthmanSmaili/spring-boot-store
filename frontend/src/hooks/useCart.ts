import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCartStore } from '../store/cartStore'
import { createCart, getCart, addToCart, updateCartItem, removeCartItem, clearCart as clearCartApi } from '../api/cart'

export function useCart() {
  const { cartId, setCartId } = useCartStore()
  const queryClient = useQueryClient()

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart', cartId],
    queryFn: () => getCart(cartId!),
    enabled: !!cartId,
  })

  const itemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const addItem = async (productId: number) => {
    let id = cartId
    if (!id) {
      const newCart = await createCart()
      id = newCart.id
      setCartId(id)
    }
    await addToCart(id, productId)
    queryClient.invalidateQueries({ queryKey: ['cart', id] })
  }

  const updateItem = async (productId: number, quantity: number) => {
    if (!cartId) return
    await updateCartItem(cartId, productId, quantity)
    queryClient.invalidateQueries({ queryKey: ['cart', cartId] })
  }

  const removeItem = async (productId: number) => {
    if (!cartId) return
    await removeCartItem(cartId, productId)
    queryClient.invalidateQueries({ queryKey: ['cart', cartId] })
  }

  const clearCart = async () => {
    if (!cartId) return
    await clearCartApi(cartId)
    queryClient.invalidateQueries({ queryKey: ['cart', cartId] })
  }

  return { cart, isLoading, addItem, updateItem, removeItem, clearCart, itemCount }
}
