import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '../api/client.js'
import { renderWithAuth } from '../test/renderWithAuth.jsx'
import { FavoriteButton } from './FavoriteButton.jsx'

vi.mock('../api/client.js', () => ({ api: { setFavorite: vi.fn() } }))

beforeEach(() => vi.clearAllMocks())

describe('FavoriteButton (модуль М3)', () => {
  it('отметка меняется сразу, ещё до ответа сервера', async () => {
    let answer
    api.setFavorite.mockReturnValue(new Promise((resolve) => { answer = resolve }))
    renderWithAuth(<FavoriteButton toolId={5} initial={false} />, { user: { role: 'client' } })
    await userEvent.click(screen.getByRole('button', { name: 'В избранное' }))
    expect(screen.getByRole('button', { name: 'Убрать из избранного' })).toHaveAttribute('aria-pressed', 'true')
    expect(api.setFavorite).toHaveBeenCalledWith(5, true)
    answer({})
  })

  it('при ошибке сервера отметка возвращается и показывается сообщение', async () => {
    api.setFavorite.mockImplementation(async () => {
      throw new Error('Сервер недоступен.')
    })
    renderWithAuth(<FavoriteButton toolId={5} initial={false} />, { user: { role: 'client' } })
    await userEvent.click(screen.getByRole('button', { name: 'В избранное' }))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('Не удалось добавить в избранное: Сервер недоступен.')
    expect(screen.getByRole('button', { name: 'В избранное' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('гостя отправляет на вход, не обращаясь к серверу', async () => {
    renderWithAuth(<FavoriteButton toolId={5} initial={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'В избранное' }))
    expect(api.setFavorite).not.toHaveBeenCalled()
  })
})
