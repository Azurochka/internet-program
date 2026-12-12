import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import { products } from './data/products.js'
import './App.css'

// год вычисляется один раз при загрузке модуля, а не при каждой отрисовке
const currentYear = new Date().getFullYear()

function App() {
  const inStockCount = products.filter((product) => product.stock > 0).length
  // toSorted возвращает новый массив; sort переставил бы элементы общего массива из products.js
  const sortedProducts = products.toSorted((a, b) => a.price - b.price)

  return (
    <>
      <Header
        shopName="Аметист"
        productCount={products.length}
        inStockCount={inStockCount}
      />
      <main>
        <ProductList products={sortedProducts} />
      </main>
      <Footer shopName="Аметист" year={currentYear} />
    </>
  )
}

export default App
