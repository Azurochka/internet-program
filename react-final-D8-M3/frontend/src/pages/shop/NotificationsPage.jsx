import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { api } from '../../api/client.js'
import { EmptyMessage, ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useNotifications } from '../../context/NotificationsContext.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { ruDateTime } from '../../utils/format.js'

export function NotificationsPage() {
  useDocumentTitle('Уведомления')
  const navigate = useNavigate()
  const { unread, setUnread } = useNotifications()
  const { data: items, error, loading, retry, setData } = useFetch(
    useCallback((signal) => api.notifications(signal), []),
  )
  const [actionError, setActionError] = useState('')

  // пришло новое уведомление, пока страница открыта (счётчик вырос) — перечитываем список
  const unreadInList = items?.filter((item) => !item.is_read).length ?? 0
  useEffect(() => {
    if (items && unread > unreadInList) retry()
  }, [unread, unreadInList, items, retry])

  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (loading && !items) return <Loading />

  async function open(item) {
    try {
      if (!item.is_read) {
        await api.readNotification(item.id)
        setUnread((count) => Math.max(0, count - 1))
      }
      if (item.tool) navigate(`/tools/${item.tool}`)
      else setData((list) => list.map((one) => (one.id === item.id ? { ...one, is_read: true } : one)))
    } catch (failure) {
      setActionError(failure.message)
    }
  }

  async function readAll() {
    try {
      await api.readAll()
      setData((list) => list.map((item) => ({ ...item, is_read: true })))
      setUnread(0)
    } catch (failure) {
      setActionError(failure.message)
    }
  }

  return (
    <>
      <div className="page-title">
        <h1>Уведомления</h1>
        {unreadInList > 0 && <button type="button" className="button button-outline" onClick={readAll}>Прочитать всё</button>}
      </div>
      {actionError && <p className="field-error" role="alert">{actionError}</p>}
      {items.length === 0 ? (
        <EmptyMessage>Уведомлений нет. Они приходят, когда инструмент из избранного снова в наличии.</EmptyMessage>
      ) : (
        <ul className="notification-list">
          {items.map((item) => (
            <li key={item.id} className={item.is_read ? '' : 'unread'}>
              <span className="muted">{ruDateTime(item.created_at)}</span>
              <span className="notification-text">{item.text}</span>
              <button type="button" className="button button-small" onClick={() => open(item)}>
                {item.tool ? 'Открыть' : 'Прочитано'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
