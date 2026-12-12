import { useEffect, useState } from 'react'
import { fetchProductsByCategory } from '../api.js'

const SIMILAR_LIMIT = 3

function SimilarProducts({ category, excludeId, onSelect }) {
  const [result, setResult] = useState({ category: null, products: [], error: null })

  useEffect(() => {
    let ignore = false

    fetchProductsByCategory(category)
      .then((products) => {
        if (!ignore) {
          setResult({ category, products, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ category, products: [], error: error.message })
        }
      })

    return () => {
      ignore = true
    }
  }, [category])

  if (result.category !== category) {
    return <p className="empty">Загрузка похожих товаров…</p>
  }
  if (result.error) {
    return <p className="error">Не удалось загрузить похожие товары: {result.error}</p>
  }

  const similar = result.products
    .filter((product) => product.id !== excludeId)
    .slice(0, SIMILAR_LIMIT)
  if (similar.length === 0) {
    return null
  }

  return (
    <div className="similar">
      <h3>Похожие товары</h3>
      <ul>
        {similar.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              className="title-link"
              onClick={() => onSelect(product.id)}
            >
              {product.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SimilarProducts
