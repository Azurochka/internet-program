import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'

import { api } from '../../api/client.js'
import { OrderBookings } from '../../components/OrderBookings.jsx'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { ruDateTime } from '../../utils/format.js'

// подписи кнопок — действия сотрудника; какие из них доступны, решает сервер (allowed_transitions)
const ACTIONS = {
  confirmed: 'Подтвердить',
  issued: 'Выдать инструмент',
  returned: 'Принять возврат',
  cancelled: 'Отменить заказ',
}

export default function StaffOrderPage() {
  const { id } = useParams()
  useDocumentTitle(`Заказ №${id} — рабочее место`)
  const { data: order, error, loading, retry, setData } = useFetch(
    useCallback((signal) => api.staffOrder(id, signal), [id]),
  )
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')

  if (error) return <ErrorMessage error={error} onRetry={error.status === 404 ? null : retry} />
  if (loading) return <Loading />

  async function move(status, label) {
    setSending(true)
    setMessage('')
    try {
      setData(await api.setOrderStatus(order.id, status))
      setMessage(`Статус изменён: «${label}».`)
    } catch (failure) {
      // сервер проверяет переход сам; например, заказ уже изменил другой сотрудник
      setMessage(failure.data?.status?.[0] ?? failure.message)
      retry()
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <p><Link to="/staff">← Все заказы</Link></p>
      <h1>Заказ №{order.id}</h1>
      <p>
        <span className={`status status-${order.status}`}>{order.status_label}</span>
        <span className="muted"> оформлен {ruDateTime(order.created_at)}, клиент {order.client}</span>
      </p>
      <p>{order.full_name}, {order.phone}</p>
      {order.comment && <p className="muted">Комментарий: {order.comment}</p>}
      <OrderBookings order={order} toolLinks={false} />
      {message && <p className="notice" role="status">{message}</p>}
      {order.allowed_transitions.length > 0 ? (
        <div className="actions">
          {order.allowed_transitions.map(({ status, label }) => (
            <button key={status} type="button" disabled={sending}
              className={status === 'cancelled' ? 'button button-danger' : 'button'}
              onClick={() => move(status, label)}>
              {ACTIONS[status] ?? label}
            </button>
          ))}
        </div>
      ) : <p className="muted">Заказ завершён, статус больше не меняется.</p>}
    </>
  )
}
