import { useEffect, useMemo, useReducer } from 'react'

import { cartReducer } from '../utils/cartReducer.js'
import { lineCost } from '../utils/dates.js'
import { CartContext } from './CartContext.js'

const STORAGE_KEY = 'sirenevyi-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const value = useMemo(() => ({
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + lineCost(line), 0),
    add: (tool, start, end, quantity, max) => dispatch({ type: 'add', tool, start, end, quantity, max }),
    setQuantity: (key, quantity) => dispatch({ type: 'setQuantity', key, quantity }),
    remove: (key) => dispatch({ type: 'remove', key }),
    clear: () => dispatch({ type: 'clear' }),
  }), [lines])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
