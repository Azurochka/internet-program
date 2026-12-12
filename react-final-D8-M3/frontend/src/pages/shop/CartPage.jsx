import { Link } from 'react-router'

import { EmptyMessage } from '../../components/StateMessage.jsx'
import { ToolImage } from '../../components/ToolImage.jsx'
import { useCart } from '../../context/CartContext.js'
import { useCartCheck } from '../../hooks/useCartCheck.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { lineCost, rentalDays } from '../../utils/dates.js'
import { ruDate, rub } from '../../utils/format.js'

export function CartPage() {
  useDocumentTitle('Корзина')
  const { lines, total, setQuantity, remove } = useCart()
  const problems = useCartCheck(lines)
  const hasProblems = Object.keys(problems).length > 0

  if (lines.length === 0) {
    return <EmptyMessage>Корзина пуста. <Link to="/">Выбрать инструмент</Link></EmptyMessage>
  }

  return (
    <>
      <h1>Корзина</h1>
      <ul className="cart-list">
        {lines.map((line) => (
          <li key={line.key} className={problems[line.key] ? 'cart-line has-problem' : 'cart-line'}>
            <ToolImage src={line.image} alt={line.name} className="cart-image" />
            <div className="cart-info">
              <Link to={`/tools/${line.toolId}?start=${line.start}&end=${line.end}`}>{line.name}</Link>
              <span className="muted">
                {ruDate(line.start)} — {ruDate(line.end)}, {rentalDays(line.start, line.end)} сут.
                · {rub(line.pricePerDay)}/сут., залог {rub(line.deposit)}
              </span>
              {problems[line.key] && <span className="field-error" role="alert">{problems[line.key]}</span>}
            </div>
            <div className="field field-small">
              <label htmlFor={`qty-${line.key}`}>Штук</label>
              <input id={`qty-${line.key}`} type="number" min="1" max="20" value={line.quantity}
                onChange={(event) => setQuantity(line.key, Number(event.target.value) || 1)} />
            </div>
            <strong className="cart-cost">{rub(lineCost(line))}</strong>
            <button type="button" className="link-button danger" onClick={() => remove(line.key)}>Убрать</button>
          </li>
        ))}
      </ul>
      <p className="muted">Стоимость строки = цена за сутки × число суток × штук + залог за каждый экземпляр.
        Окончательную сумму считает сервер при оформлении.</p>
      <div className="cart-total">
        <span>Итого с залогом: <strong>{rub(total)}</strong></span>
        {hasProblems
          ? <span className="field-error">Исправьте строки с пометкой — иначе бронь не оформится.</span>
          : <Link to="/checkout" className="button">Оформить бронь</Link>}
      </div>
    </>
  )
}
