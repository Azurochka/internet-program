import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'

import { api } from '../../api/client.js'
import { EmptyMessage, ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { ruDateTime, rub } from '../../utils/format.js'

const STATUSES = [
  ['', 'Все'], ['new', 'Новые'], ['confirmed', 'Подтверждённые'],
  ['issued', 'Выданные'], ['returned', 'Возвращённые'], ['cancelled', 'Отменённые'],
]

export default function StaffOrdersPage() {
  useDocumentTitle('Заказы — рабочее место')
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const { data: orders, error, loading, retry } = useFetch(
    useCallback((signal) => api.staffOrders(status, signal), [status]),
  )

  return (
    <>
      <h1>Заказы</h1>
      <div className="tabs" role="group" aria-label="Статус заказа">
        {STATUSES.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value}
            onClick={() => setParams(value ? { status: value } : {})}>{label}</button>
        ))}
      </div>
      {error && <ErrorMessage error={error} onRetry={retry} />}
      {loading && <Loading />}
      {orders && !loading && (orders.length === 0 ? <EmptyMessage>Заказов с таким статусом нет.</EmptyMessage> : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>№</th><th>Клиент</th><th>Оформлен</th><th>Ближайшая дата</th><th>Статус</th><th className="num">Сумма</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/staff/orders/${order.id}`}>№{order.id}</Link></td>
                  <td>{order.full_name}<br /><span className="muted">{order.phone}</span></td>
                  <td>{ruDateTime(order.created_at)}</td>
                  <td>{order.bookings[0]?.start_date.split('-').reverse().join('.')}</td>
                  <td><span className={`status status-${order.status}`}>{order.status_label}</span></td>
                  <td className="num">{rub(order.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  )
}
