// src/storage/tokens.js
import * as SecureStore from 'expo-secure-store'

// Токены лежат в защищённом хранилище ОС: Keychain на iOS, Keystore на Android.
// SecureStore асинхронный, поэтому держим копию в памяти, чтобы api.js читал токен без await.
const ACCESS_KEY = 'shop.access'
const REFRESH_KEY = 'shop.refresh'

let access = null
let refresh = null

export async function loadTokens() {
  access = await SecureStore.getItemAsync(ACCESS_KEY)
  refresh = await SecureStore.getItemAsync(REFRESH_KEY)
  return access !== null
}

export function getAccessToken() {
  return access
}

export function getRefreshToken() {
  return refresh
}

export async function saveTokens(tokens) {
  if (tokens.access) {
    access = tokens.access
    await SecureStore.setItemAsync(ACCESS_KEY, tokens.access)
  }
  if (tokens.refresh) {
    refresh = tokens.refresh
    await SecureStore.setItemAsync(REFRESH_KEY, tokens.refresh)
  }
}

export async function clearTokens() {
  access = null
  refresh = null
  await SecureStore.deleteItemAsync(ACCESS_KEY)
  await SecureStore.deleteItemAsync(REFRESH_KEY)
}
