import { Link } from 'react-router'

import { ruDate, rub } from '../utils/format.js'

export function OrderBookings({ order, toolLinks = true }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>Инструмент</th><th>Инв. номер</th><th>Даты</th><th className="num">Стоимость</th></tr>
        </thead>
        <tbody>
          {order.bookings.map((booking) => (
            <tr key={booking.id}>
              <td>{toolLinks ? <Link to={`/tools/${booking.tool_id}`}>{booking.tool}</Link> : booking.tool}</td>
              <td>{booking.unit}</td>
              <td>{ruDate(booking.start_date)} — {ruDate(booking.end_date)} ({booking.days} сут.)</td>
              <td className="num">
                {rub(booking.price_per_day)} × {booking.days} + {rub(booking.deposit)} = {rub(booking.cost)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th colSpan="3" className="num">Итого</th><th className="num">{rub(order.total_price)}</th></tr>
        </tfoot>
      </table>
    </div>
  )
}
