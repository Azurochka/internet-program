import { useCallback } from 'react'
import { Link } from 'react-router'

import { api } from '../../api/client.js'
import { EmptyMessage, ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { ToolCard } from '../../components/ToolCard.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'

export function FavoritesPage() {
  useDocumentTitle('Избранное')
  const { data: tools, error, loading, retry } = useFetch(useCallback((signal) => api.favorites(signal), []))
  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (loading) return <Loading />
  return (
    <>
      <h1>Избранное</h1>
      <p className="muted">Если инструмента нет в наличии, пришлём уведомление, когда он появится.</p>
      {tools.length === 0 ? (
        <EmptyMessage>Здесь пока пусто. Нажмите ♡ на карточке в <Link to="/">каталоге</Link>.</EmptyMessage>
      ) : (
        <div className="tool-grid">{tools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div>
      )}
    </>
  )
}
