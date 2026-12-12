import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'

import { api } from '../../api/client.js'
import { FavoriteButton } from '../../components/FavoriteButton.jsx'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { ToolImage } from '../../components/ToolImage.jsx'
import { useCart } from '../../context/CartContext.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { daysFromToday, periodError } from '../../utils/dates.js'
import { ruDate, rub } from '../../utils/format.js'

export function ToolPage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const { data: tool, error, loading, retry } = useFetch(useCallback((signal) => api.tool(id, signal), [id]))
  useDocumentTitle(tool?.name ?? 'Инструмент')

  if (error) return <ErrorMessage error={error} onRetry={error.status === 404 ? null : retry} />
  if (loading || !tool) return <Loading />

  const start = params.get('start') ?? daysFromToday(1)
  const end = params.get('end') ?? daysFromToday(3)
  const setDates = (changes) => setParams({ start, end, ...changes }, { replace: true })

  return (
    <article className="tool-page">
      <nav className="breadcrumbs" aria-label="Навигация">
        <Link to="/">Каталог</Link> / <Link to={`/?category=${tool.category.slug}`}>{tool.category.name}</Link>
      </nav>
      <div className="tool-layout">
        <ToolImage src={tool.image} alt={tool.name} className="tool-photo" />
        <div>
          <div className="title-row">
            <h1>{tool.name}</h1>
            <FavoriteButton key={tool.id} toolId={tool.id} initial={tool.is_favorite} large />
          </div>
          <p className="muted">{tool.brand.name} ({tool.brand.country}) · {tool.power_label}</p>
          <p>{tool.description}</p>
          <p className="price-big">{rub(tool.price_per_day)} за сутки</p>
          <p className="muted">Залог {rub(tool.deposit)} — возвращается, когда инструмент сдан.</p>
          {tool.working_count > 0
            ? <p><span className="badge">исправных экземпляров: {tool.working_count}</span></p>
            : <p className="notice">Сейчас нет в наличии. Добавьте в избранное ♡ — пришлём уведомление, когда появится.</p>}
          {tool.working_count > 0 && <BookingBox tool={tool} start={start} end={end} onDates={setDates} />}
          <BusyList busy={tool.busy} />
        </div>
      </div>
    </article>
  )
}

function BookingBox({ tool, start, end, onDates }) {
  const cart = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState('')
  const [check, setCheck] = useState(null)
  const dates = useDebounce(`${start}|${end}`, 300)
  const datesError = periodError(start, end)

  // правило Д8 подсказывается до отправки: сервер считает, сколько экземпляров свободно на даты
  useEffect(() => {
    const [from, to] = dates.split('|')
    if (periodError(from, to)) return
    const controller = new AbortController()
    api.availability(tool.id, from, to, controller.signal)
      .then(setCheck)
      .catch((failure) => {
        if (failure.name !== 'AbortError') setCheck({ error: failure.message })
      })
    return () => controller.abort()
  }, [dates, tool.id])

  // ответ учитываем, только если он про те даты, что сейчас в полях
  const free = !datesError && check?.start === start && check?.end === end ? check.free : null

  function addToCart(event) {
    event.preventDefault()
    if (!free) return
    const wanted = Math.min(quantity, free)
    cart.add(tool, start, end, wanted, free)
    setAdded(`Добавлено: ${wanted} шт. с ${ruDate(start)} по ${ruDate(end)}.`)
  }

  return (
    <form className="booking-box" onSubmit={addToCart}>
      <h2>Забронировать</h2>
      <div className="row">
        <div className="field">
          <label htmlFor="book-start">С</label>
          <input id="book-start" type="date" value={start} min={daysFromToday(0)}
            onChange={(event) => { setAdded(''); onDates({ start: event.target.value }) }} />
        </div>
        <div className="field">
          <label htmlFor="book-end">По</label>
          <input id="book-end" type="date" value={end} min={start}
            onChange={(event) => { setAdded(''); onDates({ end: event.target.value }) }} />
        </div>
        <div className="field field-small">
          <label htmlFor="book-quantity">Штук</label>
          <input id="book-quantity" type="number" min="1" max={free || 1} value={quantity}
            onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))} />
        </div>
      </div>
      {datesError && <p className="field-error" role="alert">{datesError}</p>}
      {!datesError && check?.error && <p className="field-error" role="alert">{check.error}</p>}
      {!datesError && free === null && !check?.error && <p className="muted">Проверяем свободные экземпляры…</p>}
      {!datesError && free === 0 && <p className="field-error">На эти даты все экземпляры заняты — выберите другие даты.</p>}
      {!datesError && free > 0 && (
        <p>
          Свободно: <strong>{free}</strong>. {check.days} сут. × {rub(tool.price_per_day)} + залог ={' '}
          <strong>{rub(check.cost)}</strong> за штуку.
          {quantity > free && <span className="field-error"> Больше {free} шт. взять нельзя.</span>}
        </p>
      )}
      <button className="button" type="submit" disabled={!free || Boolean(datesError)}>В корзину</button>
      {added && <p className="success" role="status">{added} <Link to="/cart">Перейти в корзину</Link></p>}
    </form>
  )
}

function BusyList({ busy }) {
  return (
    <section className="busy">
      <h2>Занято в ближайшие 30 дней</h2>
      {busy.length === 0 ? (
        <p className="muted">Броней нет — все исправные экземпляры свободны.</p>
      ) : (
        <ul>
          {busy.map((item) => (
            <li key={`${item.unit}-${item.start}`}>
              <span className="muted">{item.unit}</span> {ruDate(item.start)} — {ruDate(item.end)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
