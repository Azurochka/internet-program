import { useNavigate } from 'react-router'
import Cart from '../components/Cart.jsx'
import CatalogStatus from '../components/CatalogStatus.jsx'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function CartPage() {
  const { lines, total, changeQuantity, setQuantity, removeFromCart, clearCart } = useCart()
  const { status } = useCatalog()
  const navigate = useNavigate()
  useDocumentTitle('Корзина')

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <div className="narrow">
      <Cart
        lines={lines}
        total={total}
        onChangeQuantity={changeQuantity}
        onSetQuantity={setQuantity}
        onRemove={removeFromCart}
        onClear={clearCart}
        onCheckout={() => navigate('/checkout')}
      />
    </div>
  )
}

export default CartPage
