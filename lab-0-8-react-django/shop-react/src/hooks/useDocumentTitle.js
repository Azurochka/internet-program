import { useEffect } from 'react'
import { useCart } from '../context/CartContext.js'

const SHOP_NAME = 'Аметист'

// title — название страницы или null для главной: «(2) Корзина — Аметист»
export function useDocumentTitle(title) {
  const { count } = useCart()

  useEffect(() => {
    const pageTitle = title ? `${title} — ${SHOP_NAME}` : SHOP_NAME
    document.title = count > 0 ? `(${count}) ${pageTitle}` : pageTitle
  }, [title, count])
}
