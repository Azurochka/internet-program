import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

import { api, setSessionExpiredHandler } from '../api/client.js'
import { clearTokens, getAccessToken, saveTokens } from '../utils/tokenStorage.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  // пока проверяем сохранённый вход, защищённые страницы ждут, а не отправляют на /login
  const [checking, setChecking] = useState(() => Boolean(getAccessToken()))

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      navigate('/login', { state: { message: 'Сессия истекла, войдите снова.' } })
    })
  }, [navigate])

  useEffect(() => {
    if (!getAccessToken()) return
    const controller = new AbortController()
    api
      .me(controller.signal)
      .then(setUser)
      .catch((error) => {
        // сервер недоступен — токены не стираем: запустят Django, и вход сохранится
        if (error.name !== 'AbortError' && error.status === 401) clearTokens()
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false)
      })
    return () => controller.abort()
  }, [])

  const login = useCallback(async (username, password) => {
    saveTokens(await api.login({ username, password }))
    const me = await api.me()
    setUser(me)
    return me
  }, [])

  const value = useMemo(
    () => ({ user, checking, isStaff: user?.role === 'staff', login, logout }),
    [user, checking, login, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
