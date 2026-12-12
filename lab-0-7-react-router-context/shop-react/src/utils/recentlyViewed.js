const RECENT_KEY = 'ametist-recent'
const RECENT_LIMIT = 4

export function loadRecent() {
  try {
    const saved = localStorage.getItem(RECENT_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

// последний просмотренный — первым, без повторов, не больше RECENT_LIMIT
export function rememberProduct(productId) {
  const next = [productId, ...loadRecent().filter((id) => id !== productId)].slice(
    0,
    RECENT_LIMIT,
  )
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}
