import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

import { ErrorBoundary } from '../components/ErrorBoundary.jsx'
import { Loading } from '../components/StateMessage.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useNotifications } from '../context/NotificationsContext.js'

export function ShopLayout() {
  const { user, isStaff, logout } = useAuth()
  const { count } = useCart()
  const { unread } = useNotifications()
  const location = useLocation()

  return (
    <div className="page">
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="brand">🔧 Сиреневый ключ</Link>
          <nav className="main-nav" aria-label="Основное меню">
            <NavLink to="/" end>Каталог</NavLink>
            <NavLink to="/cart">Корзина{count > 0 && <span className="pill">{count}</span>}</NavLink>
            {user && <NavLink to="/favorites">♥ Избранное</NavLink>}
            {user && (
              <NavLink to="/notifications" aria-label={`Уведомления, непрочитанных: ${unread}`}>
                Уведомления{unread > 0 && <span className="pill pill-accent">{unread}</span>}
              </NavLink>
            )}
            {user && <NavLink to="/orders">Мои заказы</NavLink>}
            {isStaff && <NavLink to="/staff">Рабочее место</NavLink>}
          </nav>
          <div className="user-box">
            {user ? (
              <>
                <span className="user-name">{user.first_name || user.username}</span>
                <button type="button" className="link-button" onClick={logout}>Выйти</button>
              </>
            ) : (
              <>
                <NavLink to="/login">Войти</NavLink>
                <NavLink to="/signup">Регистрация</NavLink>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="container main">
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<Loading text="Загружаем страницу…" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="site-footer">
        <div className="container">© Сиреневый ключ — прокат инструмента. Учебный проект, вариант Д8-М3.</div>
      </footer>
    </div>
  )
}
