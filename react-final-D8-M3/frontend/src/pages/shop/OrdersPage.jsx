import { useCallback } from 'react'
import { Link } from 'react-router'

import { api } from '../../api/client.js'
import { EmptyMessage, ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { ruDateTime, rub } from '../../utils/format.js'

export function OrdersPage() {
  useDocumentTitle('Мои заказы')
  const { data: orders, error, loading, retry } = useFetch(useCallback((signal) => api.orders(signal), []))
  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (loading) return <Loading />
  return (
    <>
      <h1>Мои заказы</h1>
      {orders.length === 0 ? (
        <EmptyMessage>Заказов пока нет. <Link to="/">В каталог</Link></EmptyMessage>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`}>Заказ №{order.id}</Link>
              <span className="muted">{ruDateTime(order.created_at)}</span>
              <span className={`status status-${order.status}`}>{order.status_label}</span>
              <strong>{rub(order.total_price)}</strong>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
