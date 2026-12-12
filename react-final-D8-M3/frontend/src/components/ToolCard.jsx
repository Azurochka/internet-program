import { Link } from 'react-router'

import { rub } from '../utils/format.js'
import { FavoriteButton } from './FavoriteButton.jsx'
import { ToolImage } from './ToolImage.jsx'

export function ToolCard({ tool, search = '' }) {
  return (
    <article className="tool-card">
      <Link to={`/tools/${tool.id}${search}`} className="tool-card-image">
        <ToolImage src={tool.image} alt={tool.name} />
      </Link>
      <div className="tool-card-body">
        <div className="tool-card-meta">
          <span>{tool.brand} · {tool.power_label}</span>
          <FavoriteButton toolId={tool.id} initial={tool.is_favorite} />
        </div>
        <Link to={`/tools/${tool.id}${search}`} className="tool-card-title">{tool.name}</Link>
        <div className="tool-card-footer">
          <span className="price">{rub(tool.price_per_day)}/сут.</span>
          {tool.working_count > 0
            ? <span className="badge">в наличии {tool.working_count}</span>
            : <span className="badge badge-muted">нет в наличии</span>}
        </div>
      </div>
    </article>
  )
}
