import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder } from '../api.js'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { splitServerErrors } from '../utils/fieldErrors.js'

const apiFields = { full_name: 'name', phone: 'phone', address: 'address', comment: 'comment' }

function CheckoutPage() {
  const { lines, total, clearCart } = useCart()
  const { status } = useCatalog()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [serverErrors, setServerErrors] = useState({})
  const [placedOrderId, setPlacedOrderId] = useState(null)
  useDocumentTitle('Оформление заказа')

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    setServerErrors({})
    try {
      const order = await createOrder({
        full_name: customer.name,
        phone: customer.phone,
        address: customer.delivery === 'courier' ? customer.address : 'Самовывоз',
        comment: customer.comment,
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
      })
      setPlacedOrderId(order.id)
      clearCart()
    } catch (error) {
      const { fields, rest } = splitServerErrors(error, apiFields)
      setServerErrors(fields)
      setSubmitError(rest)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return <Navigate to={`/orders/${placedOrderId}`} replace state={{ justPlaced: true }} />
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
        initialName={`${user.first_name} ${user.last_name}`.trim()}
        isSubmitting={isSubmitting}
        submitError={submitError}
        serverErrors={serverErrors}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
      />
    </div>
  )
}

export default CheckoutPage
