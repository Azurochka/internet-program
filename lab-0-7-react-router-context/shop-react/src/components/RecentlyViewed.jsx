import { useState } from 'react'
import { Link } from 'react-router'
import { loadRecent } from '../utils/recentlyViewed.js'

function RecentlyViewed({ products }) {
  const [recentIds] = useState(loadRecent)

  const recent = recentIds
    .map((id) => products.find((product) => product.id === id))
    .filter((product) => product !== undefined)
  if (recent.length === 0) {
    return null
  }

  return (
    <section className="recent">
      <b>Вы смотрели:</b>
      {recent.map((product) => (
        <Link key={product.id} to={`/products/${product.id}`}>
          {product.title}
        </Link>
      ))}
    </section>
  )
}

export default RecentlyViewed
