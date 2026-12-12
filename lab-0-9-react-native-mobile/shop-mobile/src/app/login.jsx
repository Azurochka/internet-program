// src/app/login.jsx
import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useLeaveWhenLoggedIn } from '../hooks/useLeaveWhenLoggedIn.js'
import { colors } from '../theme.js'

export default function LoginScreen() {
  const router = useRouter()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const passwordRef = useRef(null)
  const next = useLeaveWhenLoggedIn()

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await login(username.trim(), password)
      // Дальше — useLeaveWhenLoggedIn: появился user → уходим с экрана
    } catch (err) {
      setError(err.status === 401 ? 'Неверный логин или пароль' : err.message)
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Field
        label="Логин"
        testID="login-username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="ascii-capable"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        submitBehavior="submit"
      />
      <Field
        ref={passwordRef}
        label="Пароль"
        testID="login-password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        keyboardType="ascii-capable"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Войти"
        onPress={submit}
        loading={submitting}
        disabled={username.trim() === '' || password === ''}
      />
      <Button title="Нет аккаунта? Регистрация" variant="secondary" onPress={() => router.replace({ pathname: '/register', params: next ? { next } : {} })} />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontSize: 15 },
})
