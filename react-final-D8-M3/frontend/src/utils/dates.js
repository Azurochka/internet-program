// Даты аренды — строки 'YYYY-MM-DD', как в <input type="date"> и в API.
export const MAX_RENTAL_DAYS = 30

function toIso(date) {
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function daysFromToday(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return toIso(date)
}

// сутки включительно: с 10 по 12 число — 3 суток
export function rentalDays(start, end) {
  const ms = new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)
  return Math.round(ms / 86_400_000) + 1
}

// Те же проверки, что делает сервер (RentalPeriodForm); сервер всё равно проверит ещё раз.
export function periodError(start, end) {
  if (!start || !end) return 'Укажите обе даты.'
  if (start < daysFromToday(0)) return 'Дата начала аренды уже прошла.'
  if (end < start) return 'Дата окончания раньше даты начала.'
  if (rentalDays(start, end) > MAX_RENTAL_DAYS) return `Аренда — не больше ${MAX_RENTAL_DAYS} суток.`
  return ''
}

export function lineCost(line) {
  return (line.pricePerDay * rentalDays(line.start, line.end) + line.deposit) * line.quantity
}
