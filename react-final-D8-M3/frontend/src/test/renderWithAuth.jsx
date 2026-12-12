import { render } from '@testing-library/react'
import { MemoryRouter, Routes } from 'react-router'

import { AuthContext } from '../context/AuthContext.js'

// Отрисовка с подставным входом: user = null (гость), {role: 'client'} или {role: 'staff'}.
export function renderWithAuth(ui, { user = null, checking = false, path = '/', routes = null, login } = {}) {
  const auth = { user, checking, isStaff: user?.role === 'staff', login: login ?? (async () => user), logout() {} }
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        {routes ? <Routes>{routes}</Routes> : ui}
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}
