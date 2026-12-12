import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'

import { ErrorBoundary } from '../components/ErrorBoundary.jsx'
import { Loading } from '../components/StateMessage.jsx'
import { useAuth } from '../context/AuthContext.js'

export default function StaffLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  return (
    <div className="page staff">
      <header className="site-header staff-header">
        <div className="container header-row">
          <Link to="/staff" className="brand">🔧 Рабочее место</Link>
          <nav className="main-nav" aria-label="Меню сотрудника">
            <NavLink to="/staff" end>Заказы</NavLink>
            <NavLink to="/staff/tools">Инструменты</NavLink>
            <NavLink to="/">На витрину</NavLink>
          </nav>
          <div className="user-box">
            <span className="user-name">{user.first_name || user.username}</span>
            <button type="button" className="link-button" onClick={logout}>Выйти</button>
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
    </div>
  )
}
