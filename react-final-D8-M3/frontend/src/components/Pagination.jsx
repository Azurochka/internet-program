export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Назад</button>
      <span>Страница {page} из {pages}</span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)}>Вперёд →</button>
    </nav>
  )
}
