import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { fetchOrder } from '../api.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatPrice } from '../utils/format.js'

function OrderPage() {
  const { orderId } = useParams()
  const [result, setResult] = useState({ orderId: null, order: null, error: null })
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

  if (result.orderId !== orderId) {
    return <p className="empty">Загрузка…</p>
  }

  if (result.error) {
    return (
      <section className="details narrow">
        <h2>{result.error.status === 404 ? 'Заказ не найден' : 'Ошибка загрузки'}</h2>
        <Link to="/">← Вернуться в каталог</Link>
      </section>
    )
  }

  const order = result.order

  return (
    <section className="details narrow">
      <p className="success">
        Спасибо, {order.customer.name}! Заказ №{order.id} оформлен.
      </p>
      <table className="order-items">
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.title}</td>
              <td>{item.quantity} шт.</td>
              <td>{formatPrice(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {order.discount > 0 && <p>Скидка по промокоду: {formatPrice(order.discount)}</p>}
      <p className="cart-total">Итого: {formatPrice(order.total)}</p>
      <Link to="/">← Продолжить покупки</Link>
    </section>
  )
}

export default OrderPage
