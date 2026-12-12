// src/context/CatalogProvider.jsx
import { useEffect, useState } from 'react'
import { Alert } from 'react-native'
import * as api from '../api.js'
import { CatalogContext } from './CatalogContext.js'

function CatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    let ignore = false
    api
      .fetchProducts()
      .then((data) => {
        if (!ignore) {
          setProducts(data)
          setStatus('ready')
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message)
          setStatus('error')
        }
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  // «Потянуть вниз, чтобы обновить»: список остаётся на экране, сверху крутится индикатор.
  // Запрос из обработчика события, а не из эффекта.
  async function refresh() {
    setRefreshing(true)
    try {
      setProducts(await api.fetchProducts())
    } catch (err) {
      Alert.alert('Не удалось обновить каталог', err.message)
    } finally {
      setRefreshing(false)
    }
  }

  const value = { products, status, error, refreshing, retry, refresh }

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export default CatalogProvider
