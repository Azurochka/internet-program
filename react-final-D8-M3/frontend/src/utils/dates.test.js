import { describe, expect, it } from 'vitest'

import { daysFromToday, lineCost, periodError, rentalDays } from './dates.js'

describe('даты аренды', () => {
  it('сутки считаются включительно, стоимость = цена × сутки + залог за штуку', () => {
    expect(rentalDays('2026-12-10', '2026-12-12')).toBe(3)
    const line = { start: '2026-12-10', end: '2026-12-12', pricePerDay: 500, deposit: 3000, quantity: 2 }
    expect(lineCost(line)).toBe((500 * 3 + 3000) * 2)
  })

  it('проверяет период так же, как сервер', () => {
    expect(periodError(daysFromToday(-1), daysFromToday(1))).toBe('Дата начала аренды уже прошла.')
    expect(periodError(daysFromToday(3), daysFromToday(1))).toBe('Дата окончания раньше даты начала.')
    expect(periodError(daysFromToday(1), daysFromToday(40))).toMatch('не больше 30 суток')
    expect(periodError(daysFromToday(1), daysFromToday(2))).toBe('')
  })
})
