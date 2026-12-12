// src/app/_layout.jsx
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import AuthProvider from '../context/AuthProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'
import CatalogProvider from '../context/CatalogProvider.jsx'
import { useAuth } from '../context/AuthContext.js'

// Заставка (splash screen) держится, пока не выяснили, вошёл ли пользователь
SplashScreen.preventAutoHideAsync()

function RootStack() {
  const { user, status } = useAuth()

  useEffect(() => {
    if (status === 'ready') {
      SplashScreen.hideAsync()
    }
  }, [status])

  if (status === 'checking') {
    return null
  }

  return (
    <Stack screenOptions={{ headerBackTitle: 'Назад' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="product/[id]" options={{ title: 'Товар' }} />

      {/* Только для вошедших: без входа эти экраны недоступны */}
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="checkout" options={{ title: 'Оформление заказа' }} />
        <Stack.Screen name="orders/[id]" options={{ title: 'Заказ' }} />
      </Stack.Protected>

      {/* Модальные окна: выезжают снизу поверх текущего экрана */}
      <Stack.Screen name="login" options={{ title: 'Вход', presentation: 'modal' }} />
      <Stack.Screen name="register" options={{ title: 'Регистрация', presentation: 'modal' }} />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <RootStack />
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}
