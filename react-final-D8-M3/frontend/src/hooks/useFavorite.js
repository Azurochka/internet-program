import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { api } from '../api/client.js'
import { useAuth } from '../context/AuthContext.js'

// Оптимистичное избранное: отметка меняется сразу, при ошибке сервера возвращается назад.
export function useFavorite(toolId, initial) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isFavorite, setIsFavorite] = useState(initial)
  const [error, setError] = useState('')

  async function toggle() {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    const next = !isFavorite
    setIsFavorite(next)
    setError('')
    try {
      await api.setFavorite(toolId, next)
    } catch (failure) {
      setIsFavorite(!next)
      setError(`Не удалось ${next ? 'добавить в избранное' : 'убрать из избранного'}: ${failure.message}`)
    }
  }

  return { isFavorite, toggle, error }
}
