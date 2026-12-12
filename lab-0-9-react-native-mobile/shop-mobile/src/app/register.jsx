// src/app/register.jsx
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useLeaveWhenLoggedIn } from '../hooks/useLeaveWhenLoggedIn.js'
import { colors } from '../theme.js'

const initialForm = { username: '', first_name: '', email: '', password: '' }

export default function RegisterScreen() {
  const { register } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  useLeaveWhenLoggedIn()

  function change(field) {
    return (value) => setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await register({ ...form, username: form.username.trim(), email: form.email.trim() })
    } catch (err) {
      // Ошибки валидации приходят от Django в формате DRF: {"username": ["…"]}
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Field label="Логин *" value={form.username} onChangeText={change('username')}
        autoCapitalize="none" autoCorrect={false} keyboardType="ascii-capable"
        autoComplete="username-new" />
      <Field label="Имя" value={form.first_name} onChangeText={change('first_name')}
        autoComplete="given-name" textContentType="givenName" />
      <Field label="Электронная почта" value={form.email} onChangeText={change('email')}
        keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field label="Пароль *" value={form.password} onChangeText={change('password')}
        secureTextEntry keyboardType="ascii-capable" autoComplete="new-password" textContentType="newPassword" />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Зарегистрироваться"
        onPress={submit}
        loading={submitting}
        disabled={form.username.trim() === '' || form.password === ''}
      />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontSize: 15 },
})
