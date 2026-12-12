import { afterEach, describe, expect, it, vi } from 'vitest'

import { saveTokens } from '../utils/tokenStorage.js'
import { request } from './client.js'

const json = (status, body) => Promise.resolve(new Response(JSON.stringify(body), { status }))

afterEach(() => vi.unstubAllGlobals())

describe('request', () => {
  it('три запроса с 401 одновременно — одно обновление токена, все повторяются с новым', async () => {
    saveTokens({ access: 'old', refresh: 'refresh-token' })
    const fetchMock = vi.fn((url, options) => {
      if (url.endsWith('/token/refresh/')) return json(200, { access: 'new' })
      return options.headers.Authorization === 'Bearer new' ? json(200, { ok: url }) : json(401, {})
    })
    vi.stubGlobal('fetch', fetchMock)

    const results = await Promise.all(['/api/a/', '/api/b/', '/api/c/'].map((path) => request(path)))

    expect(results.map((result) => result.ok)).toEqual(['/api/a/', '/api/b/', '/api/c/'])
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/token/refresh/'))).toHaveLength(1)
  })

  it('ошибка сервера превращается в понятный текст', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(400, { detail: 'Свободно 0 шт.' })))
    await expect(request('/api/orders/')).rejects.toMatchObject({ status: 400, message: 'Свободно 0 шт.' })
  })
})
