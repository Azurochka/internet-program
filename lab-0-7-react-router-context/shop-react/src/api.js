const API_URL = 'http://localhost:3001'

async function request(path, options) {
  let response
  try {
    response = await fetch(API_URL + path, options)
  } catch {
    throw new Error('Сервер недоступен. Проверьте, что запущен npm run api')
  }
  if (!response.ok) {
    const error = new Error(`Сервер ответил ошибкой ${response.status}`)
    error.status = response.status
    throw error
  }
  return response.json()
}

export function fetchProducts() {
  return request('/products')
}

export function fetchProductsByCategory(category) {
  return request(`/products?category=${encodeURIComponent(category)}`)
}

export function fetchProduct(id) {
  return request(`/products/${id}`)
}

export function createOrder(order) {
  return request('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  })
}

export function fetchOrder(id) {
  return request(`/orders/${id}`)
}
