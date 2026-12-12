// Вся логика изменения корзины в одном месте.
// state — массив позиций [{ productId, quantity }]. Редьюсер не меняет state,
// а всегда возвращает новый массив: иначе React не заметит изменения.
export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.find((item) => item.productId === action.productId)
      if (!existing) {
        return [...state, { productId: action.productId, quantity: 1 }]
      }
      return state.map((item) =>
        item.productId === action.productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
    }
    case 'change':
      return state
        .map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity + action.delta }
            : item,
        )
        .filter((item) => item.quantity > 0)
    case 'set': {
      // количество с клавиатуры: от 1 до остатка; пустое поле и 0 дают 1
      const quantity = Math.max(1, Math.min(action.max, Math.floor(action.quantity) || 1))
      return state.map((item) =>
        item.productId === action.productId ? { ...item, quantity } : item,
      )
    }
    case 'remove':
      return state.filter((item) => item.productId !== action.productId)
    case 'clear':
      return []
    default:
      throw new Error(`Неизвестное действие с корзиной: ${action.type}`)
  }
}
