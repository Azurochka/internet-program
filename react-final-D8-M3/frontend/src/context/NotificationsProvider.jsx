import { useCallback, useEffect, useMemo, useState } from 'react'

import { api } from '../api/client.js'
import { useAuth } from './AuthContext.js'
import { NotificationsContext } from './NotificationsContext.js'

export const POLL_INTERVAL = 30_000

// Модуль М3: счётчик непрочитанных обновляется сам — раз в 30 секунд и при возврате на вкладку.
export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const [unread, setUnread] = useState(0)

  const refresh = useCallback(() => {
    api.unreadCount().then((data) => setUnread(data.unread)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!user) return
    refresh()
    const timer = setInterval(refresh, POLL_INTERVAL)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [user, refresh])

  // после выхода счётчик не показываем, пока не войдёт следующий пользователь
  const visible = user ? unread : 0
  const value = useMemo(() => ({ unread: visible, setUnread, refresh }), [visible, refresh])
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}
