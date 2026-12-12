import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { api } from '../api/client.js'
import { Field } from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { fieldErrors } from '../utils/fieldErrors.js'
import { validateSignup } from '../utils/validation.js'

const FIELDS = [
  { name: 'username', label: 'Логин', autoComplete: 'username' },
  { name: 'first_name', label: 'Имя', autoComplete: 'given-name' },
  { name: 'last_name', label: 'Фамилия', autoComplete: 'family-name' },
  { name: 'email', label: 'Электронная почта', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password',
    hint: 'Не меньше 8 символов, не только цифры и не похож на логин.' },
]

export function SignupPage() {
  useDocumentTitle('Регистрация')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', first_name: '', last_name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const found = validateSignup(form)
    setErrors(found)
    if (Object.keys(found).length || sending) return
    setSending(true)
    try {
      await api.signup(form)
      await login(form.username, form.password)
      const from = location.state?.from
      navigate(from ? `${from.pathname}${from.search}` : '/', { replace: true })
    } catch (error) {
      setErrors({ ...fieldErrors(error), form: error.message })
      setSending(false)
    }
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <h1>Регистрация</h1>
      {FIELDS.map(({ name, label, hint, ...input }) => (
        <Field key={name} id={name} label={label} hint={hint} error={errors[name]}>
          <input id={name} name={name} value={form[name]} {...input}
            onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
        </Field>
      ))}
      {errors.form && !FIELDS.some(({ name }) => errors[name]) && (
        <p className="field-error" role="alert">{errors.form}</p>
      )}
      <button className="button" type="submit" disabled={sending}>
        {sending ? 'Регистрируем…' : 'Зарегистрироваться'}
      </button>
    </form>
  )
}
