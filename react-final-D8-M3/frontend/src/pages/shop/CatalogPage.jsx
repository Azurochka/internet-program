import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

import { api, query } from '../../api/client.js'
import { Pagination } from '../../components/Pagination.jsx'
import { SkeletonCards } from '../../components/SkeletonCards.jsx'
import { EmptyMessage, ErrorMessage } from '../../components/StateMessage.jsx'
import { ToolCard } from '../../components/ToolCard.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { periodError } from '../../utils/dates.js'

const PAGE_SIZE = 8
const POWER = [
  ['', 'Любое питание'], ['mains', 'Сетевой'], ['battery', 'Аккумуляторный'],
  ['petrol', 'Бензиновый'], ['manual', 'Ручной'],
]
const ORDERING = [
  ['name', 'По названию'], ['cheap', 'Сначала дешёвые'],
  ['expensive', 'Сначала дорогие'], ['new', 'Сначала новые'],
]

// запрос каталога по строке параметров: новая строка — новый запрос, старый отменяется
function useToolsQuery(queryString) {
  return useFetch(useCallback((signal) => api.tools(queryString, signal), [queryString]))
}

export function CatalogPage() {
  useDocumentTitle('Каталог')
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const power = params.get('power') ?? ''
  const ordering = params.get('ordering') ?? 'name'
  const start = params.get('start') ?? ''
  const end = params.get('end') ?? ''
  const page = Number(params.get('page')) || 1

  // в адрес попадают только оба поля дат и только без ошибки — иначе сервер ответит 400
  const datesError = start || end ? periodError(start, end) : ''
  const period = start && end && !datesError ? { start, end } : {}

  function update(changes) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  // поиск с задержкой: адрес (и запрос к серверу) меняется через 400 мс после последней буквы
  const [searchText, setSearchText] = useState(search)
  const searchTimer = useRef(null)
  useEffect(() => () => clearTimeout(searchTimer.current), [])
  function typeSearch(text) {
    setSearchText(text)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => update({ search: text.trim() }), 400)
  }

  const { data: categories } = useFetch(useCallback((signal) => api.categories(signal), []))
  const key = query({ search, category, power, ordering, page, ...period })
  const { data, error, loading, retry } = useToolsQuery(key)
  const cardSearch = period.start ? query(period) : ''

  return (
    <>
      <div className="page-title">
        <h1>Инструмент в аренду</h1>
        {data && <span className="muted">найдено: {data.count}</span>}
      </div>

      <section className="filters" aria-label="Отбор инструмента">
        <div className="field">
          <label htmlFor="search">Поиск</label>
          <input id="search" type="search" placeholder="перфоратор, Makita…"
            value={searchText} onChange={(event) => typeSearch(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="category">Категория</label>
          <select id="category" value={category} onChange={(event) => update({ category: event.target.value })}>
            <option value="">Все категории</option>
            {categories?.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="power">Питание</label>
          <select id="power" value={power} onChange={(event) => update({ power: event.target.value })}>
            {POWER.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="start">Свободен с</label>
          <input id="start" type="date" value={start} onChange={(event) => update({ start: event.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="end">по</label>
          <input id="end" type="date" value={end} min={start || undefined}
            onChange={(event) => update({ end: event.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="ordering">Сортировка</label>
          <select id="ordering" value={ordering} onChange={(event) => update({ ordering: event.target.value })}>
            {ORDERING.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {datesError && <p className="field-error filters-error" role="alert">Даты не учтены: {datesError}</p>}
      </section>

      {error && <ErrorMessage error={error} onRetry={retry} />}
      {loading && !data && <SkeletonCards />}
      {data && (
        <div className={loading ? 'is-reloading' : undefined}>
          {data.results.length === 0 ? (
            <EmptyMessage>Ничего не нашлось. Измените условия поиска или даты.</EmptyMessage>
          ) : (
            <div className="tool-grid">
              {data.results.map((tool) => <ToolCard key={tool.id} tool={tool} search={cardSearch} />)}
            </div>
          )}
          <Pagination page={page} pages={Math.ceil(data.count / PAGE_SIZE)}
            onChange={(number) => update({ page: number })} />
        </div>
      )}
    </>
  )
}
