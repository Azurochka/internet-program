import { describe, expect, it } from 'vitest'

import { cartReducer } from './cartReducer.js'

const tool = { id: 7, name: 'Перфоратор', image: null, price_per_day: 590, deposit: 5000 }
const add = (quantity, start = '2026-12-20', end = '2026-12-22', max = 3) =>
  ({ type: 'add', tool, start, end, quantity, max })

describe('cartReducer', () => {
  it('не кладёт больше, чем свободно экземпляров', () => {
    const lines = cartReducer(cartReducer([], add(2)), add(2))
    expect(lines).toHaveLength(1)
    expect(lines[0].quantity).toBe(3)
  })

  it('один инструмент на разные даты — разные строки', () => {
    const lines = cartReducer(cartReducer([], add(1)), add(1, '2026-12-25', '2026-12-26'))
    expect(lines.map((line) => line.key)).toEqual(['7|2026-12-20|2026-12-22', '7|2026-12-25|2026-12-26'])
  })

  it('удаляет строку и не принимает неизвестное действие', () => {
    const lines = cartReducer([], add(1))
    expect(cartReducer(lines, { type: 'remove', key: lines[0].key })).toEqual([])
    expect(() => cartReducer(lines, { type: 'oops' })).toThrow('Неизвестное действие')
  })
})
