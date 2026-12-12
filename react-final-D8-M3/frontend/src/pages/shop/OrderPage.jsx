import { useCallback, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'

import { api } from '../../api/client.js'
import { OrderBookings } from '../../components/OrderBookings.jsx'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { ruDateTime } from '../../utils/format.js'

export function OrderPage() {
  const { id } = useParams()
  const location = useLocation()
  useDocumentTitle(`Заказ №${id}`)
  const { data: order, error, loading, retry, setData } = useFetch(
    useCallback((signal) => api.order(id, signal), [id]),
  )
  const [message, setMessage] = useState(location.state?.message ?? '')
  const [cancelError, setCancelError] = useState('')
  const [sending, setSending] = useState(false)

  if (error) return <ErrorMessage error={error} onRetry={error.status === 404 ? null : retry} />
  if (loading) return <Loading />

  async function cancel() {
    if (!window.confirm(`Отменить заказ №${order.id}?`)) return
    setSending(true)
    setCancelError('')
    try {
      setData(await api.cancelOrder(order.id))
      setMessage('Заказ отменён, инструмент снова свободен на эти даты.')
    } catch (failure) {
      setCancelError(failure.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {message && <p className="success" role="status">{message}</p>}
      <h1>Заказ №{order.id}</h1>
      <p>
        <span className={`status status-${order.status}`}>{order.status_label}</span>
        <span className="muted"> оформлен {ruDateTime(order.created_at)}</span>
      </p>
      <p>{order.full_name}, {order.phone}</p>
      {order.comment && <p className="muted">{order.comment}</p>}
      <OrderBookings order={order} />
      {cancelError && <p className="field-error" role="alert">{cancelError}</p>}
      {order.can_be_cancelled && (
        <button type="button" className="button button-danger" disabled={sending} onClick={cancel}>
          Отменить заказ
        </button>
      )}
      <p><Link to="/orders">← Все заказы</Link></p>
    </>
  )
}
