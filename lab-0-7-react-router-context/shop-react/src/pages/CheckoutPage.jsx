import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder, fetchProducts } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { getDiscount } from '../utils/promo.js'

function CheckoutPage() {
  const { lines, total, clearCart } = useCart()
  const { status, setProducts } = useCatalog()
  const navigate = useNavigate()
  useDocumentTitle('Оформление заказа')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      // свежие остатки с сервера: пока покупатель заполнял форму, товар могли раскупить
      const freshProducts = await fetchProducts()
      setProducts(freshProducts)
      const shortages = lines
        .map((line) => ({
          title: line.product.title,
          quantity: line.quantity,
          stock: freshProducts.find((product) => product.id === line.productId)?.stock ?? 0,
        }))
        .filter((line) => line.stock < line.quantity)
      if (shortages.length > 0) {
        setSubmitError(
          'не хватает товара на складе: ' +
            shortages
              .map((line) => `${line.title} — в корзине ${line.quantity}, осталось ${line.stock}`)
              .join('; '),
        )
        setIsSubmitting(false)
        return
      }

      const discount = getDiscount(total, customer.promo)
      const order = await createOrder({
        customer,
        items: lines.map((line) => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),
        discount,
        total: total - discount,
        createdAt: new Date().toISOString(),
      })
      setPlacedOrderId(order.id)
      clearCart()
    } catch (error) {
      setSubmitError(error.message)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return <Navigate to={`/orders/${placedOrderId}`} replace />
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  if (lines.length === 0) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="narrow">
      <CheckoutForm
        total={total}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
      />
    </div>
  )
}

export default CheckoutPage
