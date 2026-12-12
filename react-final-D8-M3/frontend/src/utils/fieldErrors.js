// Ошибки DRF {"поле": ["…"]} → {поле: "…"} для вывода под полями формы.
export function fieldErrors(error) {
  const data = error?.data
  if (!data || typeof data !== 'object') return {}
  const result = {}
  for (const [field, messages] of Object.entries(data)) {
    if (Array.isArray(messages)) result[field] = messages.join(' ')
  }
  return result
}
