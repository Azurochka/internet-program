import { useCatalog } from '../context/CatalogContext.js'

function CatalogStatus() {
  const { status, error, retry } = useCatalog()

  if (status === 'loading') {
    return <p className="empty">Загрузка каталога…</p>
  }

  if (status === 'error') {
    return (
      <div className="load-error">
        <p>Не удалось загрузить каталог. {error}</p>
        <button type="button" onClick={retry}>
          Повторить
        </button>
      </div>
    )
  }

  return null
}

export default CatalogStatus
