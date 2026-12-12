import { Link } from 'react-router'

import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function NotFoundPage() {
  useDocumentTitle('Страница не найдена')
  return (
    <div className="state">
      <h1>404 — такой страницы нет</h1>
      <Link to="/" className="button">В каталог</Link>
    </div>
  )
}
