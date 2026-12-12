import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuth } from '../context/AuthContext.js'
import { ForbiddenPage } from '../pages/ForbiddenPage.jsx'
import { Loading } from './StateMessage.jsx'

// Защищённые маршруты: без входа — на /login (и обратно после входа), клиенту в рабочем месте — «Нет доступа».
export function RequireAuth({ staff = false }) {
  const { user, checking, isStaff } = useAuth()
  const location = useLocation()
  if (checking) return <Loading text="Проверяем вход…" />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (staff && !isStaff) return <ForbiddenPage />
  return <Outlet />
}
