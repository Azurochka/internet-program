// src/context/CartProvider.jsx
import { useEffect, useState } from 'react'
import { loadCart, saveCart } from '../storage/cart.js'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'

function CartProvider({ children }) {
  const { products } = useCatalog()
  const [cartItems, setCartItems] = useState([])
  // AsyncStorage асинхронный: пока корзина не прочитана, сохранять нельзя,
  // иначе пустой начальный массив затрёт сохранённую корзину.
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    loadCart().then((items) => {
      setCartItems(items)
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) {
      saveCart(cartItems)
    }
  }, [cartItems, loaded])

  const lines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function addToCart(productId) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
  }

  const value = {
    lines,
    count,
    total,
    getQuantity,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
