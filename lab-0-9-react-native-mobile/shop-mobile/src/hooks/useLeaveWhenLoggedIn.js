// src/hooks/useLeaveWhenLoggedIn.js
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext.js'

// Экран входа или регистрации: как только появился пользователь — уходим.
// Если пришли с параметром next (например, из корзины на оформление) — туда,
// иначе просто закрываем модальное окно.
// Переходим в эффекте, а не сразу после await login(): к этому моменту новый user
// уже отрисован и Stack.Protected успел открыть доступ к защищённым экранам.
export function useLeaveWhenLoggedIn() {
  const router = useRouter()
  const { user } = useAuth()
  const { next } = useLocalSearchParams()

  useEffect(() => {
    if (!user) {
      return
    }
    if (next) {
      router.replace(next)
    } else {
      router.back()
    }
  }, [user, next, router])

  return next
}
