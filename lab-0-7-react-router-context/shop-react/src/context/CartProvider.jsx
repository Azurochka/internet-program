import { useEffect, useReducer } from 'react'
import { cartReducer } from '../utils/cartReducer.js'
import { loadCart, saveCart } from '../utils/cartStorage.js'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'

function CartProvider({ children }) {
  const { products } = useCatalog()
  const [cartItems, dispatch] = useReducer(cartReducer, [], loadCart)

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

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
    dispatch({ type: 'add', productId })
  }

  function changeQuantity(productId, delta) {
    dispatch({ type: 'change', productId, delta })
  }

  function setQuantity(productId, quantity) {
    const product = products.find((product) => product.id === productId)
    dispatch({ type: 'set', productId, quantity, max: product.stock })
  }

  function removeFromCart(productId) {
    dispatch({ type: 'remove', productId })
  }

  function clearCart() {
    dispatch({ type: 'clear' })
  }

  const value = {
    lines,
    count,
    total,
    getQuantity,
    addToCart,
    changeQuantity,
    setQuantity,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
