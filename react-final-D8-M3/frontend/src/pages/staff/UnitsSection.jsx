import { useCallback, useState } from 'react'

import { api } from '../../api/client.js'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { fieldErrors } from '../../utils/fieldErrors.js'

const CONDITIONS = [['good', 'Исправен'], ['repair', 'В ремонте'], ['retired', 'Списан']]

// Экземпляры инструмента. Пополнение с нуля (новый исправный или возврат из ремонта)
// сервер превращает в уведомления клиентам, у которых инструмент в избранном (модуль М3).
export function UnitsSection({ toolId }) {
  const { data: units, error, loading, retry, setData } = useFetch(
    useCallback((signal) => api.units(toolId, signal), [toolId]),
  )
  const [number, setNumber] = useState('')
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')

  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (loading) return <Loading />

  const working = units.filter((unit) => unit.condition === 'good').length
  const restockNote = 'В наличии было 0 — клиенты с этим инструментом в избранном получили уведомление.'

  async function addUnit(event) {
    event.preventDefault()
    if (!number.trim()) {
      setFormError('Укажите инвентарный номер.')
      return
    }
    try {
      const unit = await api.addUnit(toolId, { inventory_number: number.trim() })
      setData((list) => [...list, unit])
      setNumber('')
      setFormError('')
      setMessage(working === 0 ? restockNote : `Экземпляр ${unit.inventory_number} добавлен.`)
    } catch (failure) {
      setFormError(fieldErrors(failure).inventory_number ?? failure.message)
    }
  }

  async function changeCondition(unit, condition) {
    try {
      const updated = await api.updateUnit(unit.id, { condition })
      setData((list) => list.map((item) => (item.id === unit.id ? updated : item)))
      setMessage(working === 0 && condition === 'good' ? restockNote : `${unit.inventory_number}: ${updated.condition_label}.`)
    } catch (failure) {
      setMessage(failure.message)
    }
  }

  return (
    <section className="units">
      <h2>Экземпляры — исправно {working} из {units.length}</h2>
      {message && <p className="notice" role="status">{message}</p>}
      <ul className="unit-list">
        {units.map((unit) => (
          <li key={unit.id}>
            <span>{unit.inventory_number}</span>
            <label className="visually-hidden" htmlFor={`unit-${unit.id}`}>Состояние {unit.inventory_number}</label>
            <select id={`unit-${unit.id}`} value={unit.condition}
              onChange={(event) => changeCondition(unit, event.target.value)}>
              {CONDITIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
      <form className="unit-add" onSubmit={addUnit} noValidate>
        <label htmlFor="new-unit">Новый экземпляр, инвентарный номер</label>
        <input id="new-unit" value={number} placeholder="ИН-0101" onChange={(event) => setNumber(event.target.value)} />
        <button className="button" type="submit">Добавить</button>
        {formError && <p className="field-error" role="alert">{formError}</p>}
      </form>
    </section>
  )
}
