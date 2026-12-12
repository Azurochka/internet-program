import { Link } from 'react-router'

import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function ForbiddenPage() {
  useDocumentTitle('Нет доступа')
  return (
    <div className="state">
      <h1>Нет доступа</h1>
      <p>Этот раздел — для сотрудников проката.</p>
      <Link to="/" className="button">В каталог</Link>
    </div>
  )
}
