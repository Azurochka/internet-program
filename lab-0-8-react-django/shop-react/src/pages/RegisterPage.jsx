import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { splitServerErrors } from '../utils/fieldErrors.js'

const initialForm = { username: '', email: '', password: '', password2: '' }
const apiFields = { username: 'username', email: 'email', password: 'password' }

function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  useDocumentTitle('Регистрация')

  if (user !== null && !isSubmitting) {
    return <Navigate to="/" replace />
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.password2) {
      setFieldErrors({ password2: 'Пароли не совпадают' })
      return
    }
    setIsSubmitting(true)
    setError(null)
    setFieldErrors({})
    try {
      await register({ username: form.username, email: form.email, password: form.password })
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (error) {
      const { fields, rest } = splitServerErrors(error, apiFields)
      setFieldErrors(fields)
      setError(rest)
      setIsSubmitting(false)
    }
  }

  function showError(field) {
    return fieldErrors[field] && <p className="error">{fieldErrors[field]}</p>
  }

  return (
    <form className="checkout narrow" onSubmit={handleSubmit}>
      <h2>Регистрация</h2>
      <label>
        Имя пользователя
        <input
          name="username"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          required
        />
      </label>
      {showError('username')}
      <label>
        Электронная почта
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      {showError('email')}
      <label>
        Пароль
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          required
        />
      </label>
      {showError('password')}
      <label>
        Пароль ещё раз
        <input
          name="password2"
          type="password"
          autoComplete="new-password"
          value={form.password2}
          onChange={handleChange}
          required
        />
      </label>
      {showError('password2')}
      {error && <p className="error">{error}</p>}
      <div className="cart-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться'}
        </button>
      </div>
      <p>
        Уже есть учётная запись?{' '}
        <Link to="/login" state={location.state}>
          Войти
        </Link>
      </p>
    </form>
  )
}

export default RegisterPage
