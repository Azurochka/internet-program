import { useCallback, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../../api/client.js'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { rub } from '../../utils/format.js'

export default function StaffToolsPage() {
  useDocumentTitle('Инструменты — рабочее место')
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search.trim())
  const { data: tools, error, loading, retry } = useFetch(
    useCallback((signal) => api.staffTools(debounced, signal), [debounced]),
  )

  return (
    <>
      <div className="page-title">
        <h1>Инструменты</h1>
        <Link to="/staff/tools/new" className="button">+ Новый инструмент</Link>
      </div>
      <div className="field field-inline">
        <label htmlFor="staff-search">Поиск</label>
        <input id="staff-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      {error && <ErrorMessage error={error} onRetry={retry} />}
      {loading && !tools && <Loading />}
      {tools && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Название</th><th className="num">Цена/сут.</th><th className="num">Исправно / всего</th><th>На витрине</th></tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.id} className={tool.working_count === 0 ? 'row-warning' : undefined}>
                  <td><Link to={`/staff/tools/${tool.id}`}>{tool.name}</Link></td>
                  <td className="num">{rub(tool.price_per_day)}</td>
                  <td className="num">{tool.working_count} / {tool.units_count}</td>
                  <td>{tool.is_active ? 'да' : 'скрыт'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
