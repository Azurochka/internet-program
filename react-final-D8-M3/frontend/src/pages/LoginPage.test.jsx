import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '../api/client.js'
import { renderWithAuth } from '../test/renderWithAuth.jsx'
import { LoginPage } from './LoginPage.jsx'

const routes = (
  <>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<p>Каталог</p>} />
  </>
)

describe('LoginPage', () => {
  it('пустая форма не уходит на сервер, ошибки под полями', async () => {
    const login = vi.fn()
    renderWithAuth(null, { routes, path: '/login', login })
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))
    expect(screen.getByText('Введите логин.')).toBeInTheDocument()
    expect(screen.getByText('Введите пароль.')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('неверный пароль — понятное сообщение, кнопка снова доступна', async () => {
    const login = vi.fn(() => Promise.reject(new ApiError(401, { detail: 'No active account' })))
    renderWithAuth(null, { routes, path: '/login', login })
    await userEvent.type(screen.getByLabelText('Логин'), 'klient')
    await userEvent.type(screen.getByLabelText('Пароль'), 'wrong-pass')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))
    expect(await screen.findByText('Неверный логин или пароль.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled()
  })

  it('после входа ведёт в каталог', async () => {
    const login = vi.fn().mockResolvedValue({ role: 'client' })
    renderWithAuth(null, { routes, path: '/login', login })
    await userEvent.type(screen.getByLabelText('Логин'), 'klient')
    await userEvent.type(screen.getByLabelText('Пароль'), 'Prokat-Klient-26')
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))
    expect(await screen.findByText('Каталог')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith('klient', 'Prokat-Klient-26')
  })
})
