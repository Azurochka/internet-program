import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'

import { RequireAuth } from './components/RequireAuth.jsx'
import { Loading } from './components/StateMessage.jsx'
import { ShopLayout } from './layouts/ShopLayout.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'
import { SignupPage } from './pages/SignupPage.jsx'
import { CartPage } from './pages/shop/CartPage.jsx'
import { CatalogPage } from './pages/shop/CatalogPage.jsx'
import { CheckoutPage } from './pages/shop/CheckoutPage.jsx'
import { FavoritesPage } from './pages/shop/FavoritesPage.jsx'
import { NotificationsPage } from './pages/shop/NotificationsPage.jsx'
import { OrderPage } from './pages/shop/OrderPage.jsx'
import { OrdersPage } from './pages/shop/OrdersPage.jsx'
import { ToolPage } from './pages/shop/ToolPage.jsx'

// Р6: рабочее место сотрудника нужно немногим — его код загружается, только когда туда зашли
const StaffLayout = lazy(() => import('./layouts/StaffLayout.jsx'))
const StaffOrdersPage = lazy(() => import('./pages/staff/StaffOrdersPage.jsx'))
const StaffOrderPage = lazy(() => import('./pages/staff/StaffOrderPage.jsx'))
const StaffToolsPage = lazy(() => import('./pages/staff/StaffToolsPage.jsx'))
const StaffToolFormPage = lazy(() => import('./pages/staff/StaffToolFormPage.jsx'))

export function App() {
  return (
    <Suspense fallback={<Loading text="Загружаем рабочее место…" />}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route index element={<CatalogPage />} />
          <Route path="tools/:id" element={<ToolPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route element={<RequireAuth />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="staff" element={<RequireAuth staff />}>
          <Route element={<StaffLayout />}>
            <Route index element={<StaffOrdersPage />} />
            <Route path="orders/:id" element={<StaffOrderPage />} />
            <Route path="tools" element={<StaffToolsPage />} />
            <Route path="tools/new" element={<StaffToolFormPage />} />
            <Route path="tools/:id" element={<StaffToolFormPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
