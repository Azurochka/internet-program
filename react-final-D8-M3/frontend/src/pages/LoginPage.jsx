import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

import { Field } from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function LoginPage() {
  useDocumentTitle('Вход')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    const found = {}
    if (!form.username.trim()) found.username = 'Введите логин.'
    if (!form.password) found.password = 'Введите пароль.'
    setErrors(found)
    if (Object.keys(found).length || sending) return
    setSending(true)
    setServerError('')
    try {
      const me = await login(form.username.trim(), form.password)
      const from = location.state?.from
      const fallback = me.role === 'staff' ? '/staff' : '/'
      navigate(from ? `${from.pathname}${from.search}` : fallback, { replace: true })
    } catch (error) {
      setServerError(error.status === 401 ? 'Неверный логин или пароль.' : error.message)
      setSending(false)
    }
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <h1>Вход</h1>
      {location.state?.message && <p className="notice">{location.state.message}</p>}
      <Field id="username" label="Логин" error={errors.username}>
        <input id="username" name="username" autoComplete="username" value={form.username} onChange={change} />
      </Field>
      <Field id="password" label="Пароль" error={errors.password}>
        <input id="password" name="password" type="password" autoComplete="current-password"
          value={form.password} onChange={change} />
      </Field>
      {serverError && <p className="field-error" role="alert">{serverError}</p>}
      <button className="button" type="submit" disabled={sending}>{sending ? 'Входим…' : 'Войти'}</button>
      <p>Нет аккаунта? <Link to="/signup" state={location.state}>Зарегистрироваться</Link></p>
    </form>
  )
}
