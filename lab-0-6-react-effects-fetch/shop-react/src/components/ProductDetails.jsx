import { useEffect, useState } from 'react'
import { fetchProduct } from '../api.js'
import { formatPrice } from '../utils/format.js'
import SimilarProducts from './SimilarProducts.jsx'

function ProductDetails({ productId, inCart, onAdd, onSelect, onClose }) {
  const [result, setResult] = useState({ productId: null, product: null, error: null })

  useEffect(() => {
    let ignore = false

    fetchProduct(productId)
      .then((product) => {
        if (!ignore) {
          setResult({ productId, product, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ productId, product: null, error: error.message })
        }
      })

    return () => {
      ignore = true
    }
  }, [productId])

  let content
  if (result.productId !== productId) {
    content = <p className="empty">Загрузка…</p>
  } else if (result.error) {
    content = <p className="error">Не удалось загрузить товар: {result.error}</p>
  } else {
    const product = result.product
    const available = product.stock - inCart
    content = (
      <>
        <span className="card-category">{product.category}</span>
        <h2>{product.title}</h2>
        <p>{product.description}</p>
        <p className="card-price">{formatPrice(product.price)}</p>
        {product.stock > 0 ? (
          <p className="card-stock">Осталось: {available} шт.</p>
        ) : (
          <p className="card-stock out">Нет в наличии</p>
        )}
        <button
          type="button"
          disabled={available <= 0}
          onClick={() => onAdd(product.id)}
        >
          В корзину
        </button>
        {inCart > 0 && <p className="card-incart">В корзине: {inCart}</p>}
        <SimilarProducts
          category={product.category}
          excludeId={product.id}
          onSelect={onSelect}
        />
      </>
    )
  }

  return (
    <section className="details">
      <button type="button" className="secondary details-close" onClick={onClose}>
        Закрыть
      </button>
      {content}
    </section>
  )
}

export default ProductDetails
