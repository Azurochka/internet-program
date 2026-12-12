import { useCallback, useEffect, useState } from 'react'

// Загрузка с защитой от гонки: при новом запросе старый отменяется (AbortController),
// и его ответ уже не попадёт в состояние. load(signal) — стабильная функция (useCallback):
// новая функция = новый запрос. Пока идёт новый запрос, прежние данные остаются в data.
export function useFetch(load) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ data: null, error: null, load: null, attempt: -1 })

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
      .then((data) => setState({ data, error: null, load, attempt }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, load, attempt })
      })
    return () => controller.abort()
  }, [load, attempt])

  const loading = state.load !== load || state.attempt !== attempt
  const retry = useCallback(() => setAttempt((number) => number + 1), [])
  const setData = useCallback((update) =>
    setState((previous) => ({
      ...previous,
      data: typeof update === 'function' ? update(previous.data) : update,
    })), [])

  return { data: state.data, error: loading ? null : state.error, loading, retry, setData }
}
