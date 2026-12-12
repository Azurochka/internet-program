import { useEffect, useReducer, useState } from 'react'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import ProductSkeleton from './components/ProductSkeleton.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import { createOrder, fetchProducts } from './api.js'
import { cartReducer } from './utils/cartReducer.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { loadCart, saveCart } from './utils/cartStorage.js'
import { loadFilters, saveFilters } from './utils/filtersStorage.js'
import { formatPrice } from './utils/format.js'
import { getDiscount } from './utils/promo.js'
import './App.css'

// год вычисляется один раз при загрузке модуля, а не при каждой отрисовке
const currentYear = new Date().getFullYear()

const skeletonKeys = [1, 2, 3, 4, 5, 6]

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

function App() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const [cartItems, dispatch] = useReducer(cartReducer, [], loadCart)
  const [filters, setFilters] = useState(() => loadFilters(initialFilters))
  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await fetchProducts()
        if (!ignore) {
          setProducts(data)
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(error.message)
          setStatus('error')
        }
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [attempt])

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  useEffect(() => {
    saveFilters(filters)
  }, [filters])

  const inStockCount = products.filter((product) => product.stock > 0).length
  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const cartLines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

  useEffect(() => {
    document.title = cartCount > 0 ? `(${cartCount}) Аметист` : 'Аметист'
  }, [cartCount])

  function retryLoad() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function updateFilter(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  function resetFilters() {
    setFilters(initialFilters)
  }

  function addToCart(productId) {
    dispatch({ type: 'add', productId })
    setLastOrder(null)
  }

  function changeQuantity(productId, delta) {
    dispatch({ type: 'change', productId, delta })
  }

  function setQuantity(productId, quantity) {
    const product = products.find((product) => product.id === productId)
    dispatch({ type: 'set', productId, quantity, max: product.stock })
  }

  function removeFromCart(productId) {
    dispatch({ type: 'remove', productId })
  }

  function clearCart() {
    dispatch({ type: 'clear' })
    setIsCheckout(false)
  }

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      // свежие остатки с сервера: пока покупатель заполнял форму, товар могли раскупить
      const freshProducts = await fetchProducts()
      setProducts(freshProducts)
      const shortages = cartLines
        .map((line) => ({
          title: line.product.title,
          quantity: line.quantity,
          stock: freshProducts.find((product) => product.id === line.productId)?.stock ?? 0,
        }))
        .filter((line) => line.stock < line.quantity)
      if (shortages.length > 0) {
        setSubmitError(
          'не хватает товара на складе: ' +
            shortages
              .map((line) => `${line.title} — в корзине ${line.quantity}, осталось ${line.stock}`)
              .join('; '),
        )
        return
      }

      const discount = getDiscount(cartTotal, customer.promo)
      const order = await createOrder({
        customer,
        items: cartLines.map((line) => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),
        discount,
        total: cartTotal - discount,
        createdAt: new Date().toISOString(),
      })
      setLastOrder(order)
      dispatch({ type: 'clear' })
      setIsCheckout(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header
        shopName="Аметист"
        productCount={products.length}
        inStockCount={inStockCount}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />
      <main className="layout">
        <div>
          {status === 'loading' && (
            <section className="product-list" aria-label="Загрузка каталога">
              {skeletonKeys.map((key) => (
                <ProductSkeleton key={key} />
              ))}
            </section>
          )}

          {status === 'error' && (
            <div className="load-error">
              <p>Не удалось загрузить каталог. {loadError}</p>
              <button type="button" onClick={retryLoad}>
                Повторить
              </button>
            </div>
          )}

          {status === 'success' && (
            <>
              {selectedId !== null && (
                <ProductDetails
                  productId={selectedId}
                  inCart={getQuantity(selectedId)}
                  onAdd={addToCart}
                  onSelect={setSelectedId}
                  onClose={() => setSelectedId(null)}
                />
              )}
              <Filters
                filters={filters}
                categories={categories}
                onChange={updateFilter}
                onReset={resetFilters}
              />
              <p className="found">
                Найдено {visibleProducts.length} из {products.length}
              </p>
              <ProductList
                products={visibleProducts}
                cartItems={cartItems}
                onAdd={addToCart}
                onSelect={setSelectedId}
                onReset={resetFilters}
              />
            </>
          )}
        </div>
        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}! Заказ №{lastOrder.id} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}
          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
              isSubmitting={isSubmitting}
              submitError={submitError}
              onSubmit={placeOrder}
              onCancel={() => setIsCheckout(false)}
            />
          ) : (
            <Cart
              lines={cartLines}
              total={cartTotal}
              onChangeQuantity={changeQuantity}
              onSetQuantity={setQuantity}
              onRemove={removeFromCart}
              onClear={clearCart}
              onCheckout={() => setIsCheckout(true)}
            />
          )}
        </aside>
      </main>
      <Footer shopName="Аметист" year={currentYear} />
    </>
  )
}

export default App
