// src/api.js
import { API_URL } from './config.js'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './storage/tokens.js'

const TIMEOUT_MS = 10000
const UNAVAILABLE =
  `Сервер ${API_URL} недоступен. Проверьте, что Django запущен командой ` +
  '"python manage.py runserver 0.0.0.0:8000" и телефон в той же сети Wi-Fi'

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export function mediaUrl(path) {
  if (!path) {
    return null
  }
  return path.startsWith('http') ? path : API_URL + path
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }

  // В мобильной сети запрос может «повиснуть» надолго: ставим свой тайм-аут.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    throw new Error(UNAVAILABLE)
  } finally {
    clearTimeout(timer)
  }
}

async function refreshAccessToken() {
  const response = await send('/api/auth/token/refresh/', {
    method: 'POST',
    body: { refresh: getRefreshToken() },
    auth: false,
  })
  if (!response.ok) {
    return false
  }
  await saveTokens(await response.json())
  return true
}

function errorMessage(data) {
  if (typeof data.detail === 'string') {
    return data.detail
  }
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${[].concat(messages).join(' ')}`)
    .join('\n')
}

async function request(path, options) {
  let response = await send(path, options)

  if (response.status === 401 && getRefreshToken()) {
    const refreshed = await refreshAccessToken()
    if (!refreshed) {
      await clearTokens()
      onUnauthorized()
    }
    response = await send(path, options)
  }

  if (!response.ok) {
    let message = `Сервер ответил ошибкой ${response.status}`
    try {
      message = errorMessage(await response.json()) || message
    } catch {
      // тело ответа не JSON (например, страница ошибки Django) — оставляем общее сообщение
    }
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return response.json()
}

// Каталог в №0.8 (задание 4) отдаётся по страницам. Приложению нужен весь каталог
// разом, как корзине в shop-react, поэтому просим одну большую страницу.
export async function fetchProducts() {
  const data = await request('/api/catalog/products/?page_size=100', { auth: false })
  return data.results
}

export function fetchProduct(id) {
  return request(`/api/catalog/products/${id}/`, { auth: false })
}

export function login(username, password) {
  return request('/api/auth/token/', {
    method: 'POST',
    body: { username, password },
    auth: false,
  })
}

export function register(data) {
  return request('/api/auth/register/', { method: 'POST', body: data, auth: false })
}

export function fetchMe() {
  return request('/api/auth/me/')
}

export function createOrder(order) {
  return request('/api/orders/', { method: 'POST', body: order })
}

export function fetchOrders() {
  return request('/api/orders/')
}

export function fetchOrder(id) {
  return request(`/api/orders/${id}/`)
}
