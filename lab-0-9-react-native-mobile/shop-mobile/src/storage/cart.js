// src/storage/cart.js
import AsyncStorage from '@react-native-async-storage/async-storage'

const CART_KEY = 'shop.cart'

export async function loadCart() {
  try {
    const saved = await AsyncStorage.getItem(CART_KEY)
    const items = saved ? JSON.parse(saved) : []
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export async function saveCart(items) {
  try {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(items))
  } catch {
    // нет места или хранилище недоступно — корзина просто не переживёт перезапуск
  }
}
