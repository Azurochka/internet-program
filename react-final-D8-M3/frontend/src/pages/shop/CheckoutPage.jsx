import { useState } from 'react'
import { Navigate } from 'react-router'

import { api } from '../../api/client.js'
import { Field } from '../../components/Field.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { useCart } from '../../context/CartContext.js'
import { useCartCheck } from '../../hooks/useCartCheck.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { fieldErrors } from '../../utils/fieldErrors.js'
import { rub, ruDate } from '../../utils/format.js'
import { validateCheckout } from '../../utils/validation.js'

export function CheckoutPage() {
  useDocumentTitle('Оформление брони')
  const { user } = useAuth()
  const cart = useCart()
  const problems = useCartCheck(cart.lines)
  const [form, setForm] = useState({
    full_name: [user.first_name, user.last_name].filter(Boolean).join(' '),
    phone: '',
    comment: '',
  })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [placedId, setPlacedId] = useState(null)

  // после оформления корзина пуста — уходим на страницу заказа, а не в корзину
  if (placedId) {
    return <Navigate to={`/orders/${placedId}`} replace
      state={{ message: `Бронь №${placedId} оформлена. Ждём вас в пункте выдачи!` }} />
  }
  if (cart.lines.length === 0) return <Navigate to="/cart" replace />

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    const found = validateCheckout(form)
    setErrors(found)
    if (Object.keys(found).length || sending) return
    setSending(true)
    try {
      const order = await api.placeOrder({
        ...form,
        // серверу — только выбор клиента; цены и суммы он считает сам
        lines: cart.lines.map(({ toolId, start, end, quantity }) => ({ tool: toolId, start, end, quantity })),
      })
      setPlacedId(order.id)
      cart.clear()
    } catch (error) {
      // данные формы и корзина остаются — можно исправить и отправить снова
      setErrors({ ...fieldErrors(error), form: error.message })
      setSending(false)
    }
  }

  return (
    <div className="checkout">
      <form className="form-card" onSubmit={submit} noValidate>
        <h1>Оформление брони</h1>
        <Field id="full_name" label="ФИО" error={errors.full_name}>
          <input id="full_name" name="full_name" autoComplete="name" value={form.full_name} onChange={change} />
        </Field>
        <Field id="phone" label="Телефон" error={errors.phone}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+7 913 000-00-00"
            value={form.phone} onChange={change} />
        </Field>
        <Field id="comment" label="Комментарий" error={errors.comment}>
          <textarea id="comment" name="comment" rows="3" placeholder="Например: заберу в 9 утра"
            value={form.comment} onChange={change} />
        </Field>
        {errors.form && <p className="field-error" role="alert">{errors.form}</p>}
        <button className="button" type="submit" disabled={sending}>{sending ? 'Бронируем…' : 'Забронировать'}</button>
      </form>
      <aside className="summary">
        <h2>Ваша бронь</h2>
        <ul>
          {cart.lines.map((line) => (
            <li key={line.key}>
              {line.name} × {line.quantity}
              <span className="muted"> {ruDate(line.start)}–{ruDate(line.end)}</span>
              {problems[line.key] && <span className="field-error"> {problems[line.key]}</span>}
            </li>
          ))}
        </ul>
        <p>Итого с залогом: <strong>{rub(cart.total)}</strong></p>
        <p className="muted">Оплата и залог — при получении инструмента.</p>
      </aside>
    </div>
  )
}
