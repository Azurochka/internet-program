import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { cancelOrder, fetchOrder } from '../api.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatPrice } from '../utils/format.js'

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' })

function OrderPage() {
  const { orderId } = useParams()
  const location = useLocation()
  const [result, setResult] = useState({ orderId: null, order: null, error: null })
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)
  useDocumentTitle(`Заказ №${orderId}`)

  useEffect(() => {
    let ignore = false

    fetchOrder(orderId)
      .then((order) => {
        if (!ignore) {
          setResult({ orderId, order, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ orderId, order: null, error })
        }
      })

    return () => {
      ignore = true
    }
  }, [orderId])

  async function handleCancel() {
    setIsCancelling(true)
    setCancelError(null)
    try {
      const order = await cancelOrder(orderId)
      setResult({ orderId, order, error: null })
    } catch (error) {
      setCancelError(error.message)
    } finally {
      setIsCancelling(false)
    }
  }

  if (result.orderId !== orderId) {
    return <p className="empty">Загрузка…</p>
  }

  if (result.error) {
    return (
      <section className="details narrow">
        <h2>{result.error.status === 404 ? 'Заказ не найден' : 'Ошибка загрузки'}</h2>
        <Link to="/orders">← Мои заказы</Link>
      </section>
    )
  }

  const order = result.order

  return (
    <section className="details narrow">
      {location.state?.justPlaced && (
        <p className="success">Спасибо, {order.full_name}! Заказ оформлен.</p>
      )}
      <h2>Заказ №{order.id}</h2>
      <p>
        {dateFormat.format(new Date(order.created_at))} · <b>{order.status_display}</b>
      </p>
      <p>
        {order.full_name}, {order.phone}, {order.address}
      </p>
      <table className="order-items">
        <tbody>
          {order.items.map((item) => (
            <tr key={item.product_id}>
              <td>{item.title}</td>
              <td>{item.quantity} шт.</td>
              <td>{formatPrice(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cart-total">Итого: {formatPrice(order.total_price)}</p>
      {cancelError && <p className="error">Не удалось отменить заказ: {cancelError}</p>}
      {order.status === 'new' && (
        <p>
          <button type="button" className="secondary" disabled={isCancelling} onClick={handleCancel}>
            {isCancelling ? 'Отменяем…' : 'Отменить заказ'}
          </button>
        </p>
      )}
      <Link to="/orders">← Мои заказы</Link>
    </section>
  )
}

export default OrderPage
