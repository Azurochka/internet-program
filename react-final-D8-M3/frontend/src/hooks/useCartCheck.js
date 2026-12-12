import { useEffect, useState } from 'react'

import { api } from '../api/client.js'
import { periodError } from '../utils/dates.js'

// Подсказка по правилу Д8 ещё в корзине: для каждой строки спрашиваем сервер, сколько свободно.
// Возвращает {ключ строки: текст проблемы}; пустой объект — всё в порядке.
export function useCartCheck(lines) {
  const [problems, setProblems] = useState({})
  const signature = lines.map((line) => `${line.key}:${line.quantity}`).join(',')

  useEffect(() => {
    const controller = new AbortController()
    Promise.all(lines.map(async (line) => {
      const error = periodError(line.start, line.end)
      if (error) return [line.key, error]
      const { free } = await api.availability(line.toolId, line.start, line.end, controller.signal)
      if (free < line.quantity) {
        return [line.key, free === 0 ? 'На эти даты все экземпляры уже заняты.' : `На эти даты свободно только ${free} шт.`]
      }
      return null
    }))
      .then((found) => setProblems(Object.fromEntries(found.filter(Boolean))))
      .catch(() => {})
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- строки сравниваем по signature
  }, [signature])

  return problems
}
