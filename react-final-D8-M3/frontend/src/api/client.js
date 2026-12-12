// Единственное место, где фронтенд ходит в Django: адрес, JWT, обновление токена, ошибки.
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '../utils/tokenStorage.js'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, data) {
    super(errorText(status, data))
    this.status = status
    this.data = data
  }
}

function errorText(status, data) {
  // status 0 — fetch не дошёл до сервера; 5xx без JSON — так прокси Vite отвечает, когда Django остановлен
  if (status === 0 || (status >= 500 && data === null)) {
    return 'Сервер недоступен. Проверьте, что Django запущен (python manage.py runserver).'
  }
  if (data?.detail) return data.detail
  if (data?.non_field_errors) return data.non_field_errors.join(' ')
  if (status === 404) return 'Не найдено.'
  if (status >= 500) return 'Ошибка на сервере. Попробуйте ещё раз.'
  return 'Проверьте введённые данные.'
}

// вызывается, когда refresh тоже истёк: AuthProvider выходит и ведёт на /login
let onSessionExpired = () => {}
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler
}

// Если несколько запросов одновременно получили 401, все ждут одно и то же обновление.
let refreshing = null

function refreshAccessToken() {
  if (!refreshing) {
    refreshing = (async () => {
      const refresh = getRefreshToken()
      if (!refresh) return false
      const response = await fetch(`${API_URL}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (!response.ok) return false
      saveTokens(await response.json())
      return true
    })()
      .catch(() => false)
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

async function send(path, { method = 'GET', body, signal, auth = true } = {}) {
  const headers = {}
  const token = auth && getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let payload = body
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  try {
    return await fetch(`${API_URL}${path}`, { method, headers, body: payload, signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, null)
  }
}

export async function request(path, options = {}) {
  let response = await send(path, options)
  if (response.status === 401 && getRefreshToken() && options.auth !== false) {
    if (await refreshAccessToken()) {
      response = await send(path, options)
    } else {
      clearTokens()
      onSessionExpired()
    }
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, data)
  return data
}

export function query(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) search.set(key, value)
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const api = {
  login: (credentials) => request('/api/auth/token/', { method: 'POST', body: credentials, auth: false }),
  signup: (data) => request('/api/auth/signup/', { method: 'POST', body: data, auth: false }),
  me: (signal) => request('/api/auth/me/', { signal }),

  tools: (queryString, signal) => request(`/api/catalog/tools/${queryString}`, { signal }),
  tool: (id, signal) => request(`/api/catalog/tools/${id}/`, { signal }),
  availability: (id, start, end, signal) =>
    request(`/api/catalog/tools/${id}/availability/${query({ start, end })}`, { signal }),
  categories: (signal) => request('/api/catalog/categories/', { signal }),
  brands: (signal) => request('/api/catalog/brands/', { signal }),

  orders: (signal) => request('/api/orders/', { signal }),
  order: (id, signal) => request(`/api/orders/${id}/`, { signal }),
  placeOrder: (data) => request('/api/orders/', { method: 'POST', body: data }),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel/`, { method: 'POST' }),

  favorites: (signal) => request('/api/favorites/', { signal }),
  setFavorite: (toolId, on) => request(`/api/favorites/${toolId}/`, { method: on ? 'PUT' : 'DELETE' }),
  notifications: (signal) => request('/api/notifications/', { signal }),
  unreadCount: (signal) => request('/api/notifications/unread-count/', { signal }),
  readNotification: (id) => request(`/api/notifications/${id}/read/`, { method: 'POST' }),
  readAll: () => request('/api/notifications/read-all/', { method: 'POST' }),

  staffOrders: (status, signal) => request(`/api/staff/orders/${query({ status })}`, { signal }),
  staffOrder: (id, signal) => request(`/api/staff/orders/${id}/`, { signal }),
  setOrderStatus: (id, status) => request(`/api/staff/orders/${id}/status/`, { method: 'POST', body: { status } }),
  staffTools: (search, signal) => request(`/api/staff/tools/${query({ search })}`, { signal }),
  staffTool: (id, signal) => request(`/api/staff/tools/${id}/`, { signal }),
  saveTool: (id, formData) =>
    request(id ? `/api/staff/tools/${id}/` : '/api/staff/tools/', { method: id ? 'PATCH' : 'POST', body: formData }),
  units: (toolId, signal) => request(`/api/staff/tools/${toolId}/units/`, { signal }),
  addUnit: (toolId, data) => request(`/api/staff/tools/${toolId}/units/`, { method: 'POST', body: data }),
  updateUnit: (id, data) => request(`/api/staff/units/${id}/`, { method: 'PATCH', body: data }),
}
