import { screen } from '@testing-library/react'
import { Route } from 'react-router'
import { describe, expect, it } from 'vitest'

import { renderWithAuth } from '../test/renderWithAuth.jsx'
import { RequireAuth } from './RequireAuth.jsx'

const routes = (
  <>
    <Route path="/login" element={<p>Страница входа</p>} />
    <Route element={<RequireAuth />}>
      <Route path="/orders" element={<p>Мои заказы</p>} />
    </Route>
    <Route element={<RequireAuth staff />}>
      <Route path="/staff" element={<p>Рабочее место</p>} />
    </Route>
  </>
)

describe('RequireAuth', () => {
  it('гостя отправляет на страницу входа', () => {
    renderWithAuth(null, { routes, path: '/orders' })
    expect(screen.getByText('Страница входа')).toBeInTheDocument()
  })

  it('пока проверяется сохранённый вход, не выбрасывает на /login', () => {
    renderWithAuth(null, { routes, path: '/orders', checking: true })
    expect(screen.getByText('Проверяем вход…')).toBeInTheDocument()
  })

  it('клиенту в рабочем месте показывает «Нет доступа», сотруднику — раздел', () => {
    const { unmount } = renderWithAuth(null, { routes, path: '/staff', user: { role: 'client' } })
    expect(screen.getByRole('heading', { name: 'Нет доступа' })).toBeInTheDocument()
    unmount()
    renderWithAuth(null, { routes, path: '/staff', user: { role: 'staff' } })
    expect(screen.getByText('Рабочее место')).toBeInTheDocument()
  })
})
