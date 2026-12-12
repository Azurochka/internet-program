// src/utils/catalog.js
export function getCategories(products) {
  const names = new Set(products.map((product) => product.category))
  return [...names].sort((a, b) => a.localeCompare(b, 'ru'))
}

export function filterProducts(products, { query, category }) {
  const text = query.trim().toLowerCase()
  return products.filter(
    (product) =>
      (category === '' || product.category === category) &&
      (text === '' || product.title.toLowerCase().includes(text)),
  )
}
