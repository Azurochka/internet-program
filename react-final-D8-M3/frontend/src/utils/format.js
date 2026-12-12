const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

export function rub(value) {
  return `${money.format(Number(value))} ₽`
}

// 'YYYY-MM-DD' → '13.12.2026' без сдвига часового пояса
export function ruDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

export function ruDateTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
}
