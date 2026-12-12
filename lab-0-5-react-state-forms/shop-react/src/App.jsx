import { useReducer, useState } from 'react'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import ProductList from './components/ProductList.jsx'
import Cart from './components/Cart.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import { products } from './data/products.js'
import { filterProducts, sortProducts } from './utils/catalog.js'
import { cartReducer } from './utils/cartReducer.js'
import { formatPrice } from './utils/format.js'
import { getDiscount } from './utils/promo.js'
import './App.css'

// год вычисляется один раз при загрузке модуля, а не при каждой отрисовке
const currentYear = new Date().getFullYear()
const inStockCount = products.filter((product) => product.stock > 0).length

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'default',
}

const categories = [...new Set(products.map((product) => product.category))].toSorted()

function App() {
  const [cartItems, dispatch] = useReducer(cartReducer, [])
  const [filters, setFilters] = useState(initialFilters)
  const [isCheckout, setIsCheckout] = useState(false)
  const [lastOrder, setLastOrder] = useState(null)

  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  const cartLines = cartItems.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }))
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  )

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

  function placeOrder(customer) {
    const discount = getDiscount(cartTotal, customer.promo)
    const order = {
      number: Date.now() % 100000,
      customer,
      items: cartLines.map((line) => ({
        productId: line.productId,
        title: line.product.title,
        price: line.product.price,
        quantity: line.quantity,
      })),
      discount,
      total: cartTotal - discount,
    }
    console.log('Новый заказ:', order)
    setLastOrder(order)
    dispatch({ type: 'clear' })
    setIsCheckout(false)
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
            onReset={resetFilters}
          />
        </div>
        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}! Заказ №{lastOrder.number} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}
          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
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
