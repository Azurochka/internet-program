// Корзина проката: строка = инструмент + даты. Один инструмент на разные даты — разные строки.
export const lineKey = (toolId, start, end) => `${toolId}|${start}|${end}`

export function cartReducer(lines, action) {
  switch (action.type) {
    case 'add': {
      const { tool, start, end, quantity, max } = action
      const key = lineKey(tool.id, start, end)
      const existing = lines.find((line) => line.key === key)
      const wanted = (existing?.quantity ?? 0) + quantity
      const capped = Math.min(wanted, max)
      if (existing) {
        return lines.map((line) => (line.key === key ? { ...line, quantity: capped } : line))
      }
      return [
        ...lines,
        {
          key,
          toolId: tool.id,
          name: tool.name,
          image: tool.image,
          pricePerDay: tool.price_per_day,
          deposit: tool.deposit,
          start,
          end,
          quantity: capped,
        },
      ]
    }
    case 'setQuantity':
      return lines.map((line) =>
        line.key === action.key ? { ...line, quantity: Math.max(1, action.quantity) } : line,
      )
    case 'remove':
      return lines.filter((line) => line.key !== action.key)
    case 'clear':
      return []
    default:
      throw new Error(`Неизвестное действие корзины: ${action.type}`)
  }
}
