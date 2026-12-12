import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './utils/tokenStorage.js'

const API_URL = import.meta.env.VITE_API_URL ?? ''
const UNAVAILABLE = 'Сервер недоступен. Проверьте, что запущен Django: python manage.py runserver'

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error(UNAVAILABLE)
  }
  if (response.status === 502) {
    throw new Error(UNAVAILABLE)
  }
  return response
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
  saveTokens(await response.json())
  return true
}

// Обновление, которое идёт прямо сейчас. Запросы, получившие 401 одновременно,
// ждут один и тот же Promise — на сервер уходит один token/refresh/, а не по одному на запрос.
let refreshInProgress = null

function refreshOnce() {
  if (refreshInProgress === null) {
    refreshInProgress = refreshAccessToken()
      .then((refreshed) => {
        if (!refreshed) {
          clearTokens()
          onUnauthorized()
        }
        return refreshed
      })
      .finally(() => {
        refreshInProgress = null
      })
  }
  return refreshInProgress
}

function errorMessage(data) {
  if (typeof data.detail === 'string') {
    return data.detail
  }
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${[].concat(messages).join(' ')}`)
    .join('; ')
}

async function request(path, options) {
  let response = await send(path, options)

  if (response.status === 401 && getRefreshToken()) {
    await refreshOnce()
    response = await send(path, options)
  }

  if (!response.ok) {
    let message = `Сервер ответил ошибкой ${response.status}`
    let data = null
    try {
      data = await response.json()
      message = errorMessage(data) || message
    } catch {
      // тело ответа не JSON — оставляем общее сообщение
    }
    const error = new Error(message)
    error.status = response.status
    // исходный ответ DRF: { "поле": ["сообщение"] } — чтобы показать ошибку под полем
    error.data = data
    throw error
  }
  return response.json()
}

// весь каталог одним запросом: корзине нужны цены и остатки любых товаров
export function fetchProducts() {
  return request('/api/catalog/products/?page_size=100').then((data) => data.results)
}

// одна страница каталога: { count, next, previous, results }
export function fetchProductsPage(params) {
  return request(`/api/catalog/products/?${new URLSearchParams(params).toString()}`)
}

export function fetchCategories() {
  return request('/api/catalog/categories/')
}

export function fetchProductsByCategory(categorySlug) {
  return fetchProductsPage({ category: categorySlug, page_size: 4 }).then((data) => data.results)
}

export function fetchProduct(id) {
  return request(`/api/catalog/products/${id}/`)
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

export function updateMe(data) {
  return request('/api/auth/me/', { method: 'PATCH', body: data })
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

export function cancelOrder(id) {
  return request(`/api/orders/${id}/cancel/`, { method: 'POST' })
}
