import { Link, NavLink } from 'react-router'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
  const { count, total } = useCart()

  return (
    <header className="header">
      <Link to="/" className="brand">
        Аметист
      </Link>
      <nav className="nav">
        <NavLink to="/" end>
          Каталог
        </NavLink>
        <NavLink to="/cart">
          {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина'}
        </NavLink>
      </nav>
    </header>
  )
}

export default Header
