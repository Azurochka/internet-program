import { useState } from 'react'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { splitServerErrors } from '../utils/fieldErrors.js'

const apiFields = { first_name: 'first_name', last_name: 'last_name', email: 'email' }

function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  useDocumentTitle('Профиль')

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setSaved(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSaving(true)
    setError(null)
    setFieldErrors({})
    try {
      await updateProfile(form)
      setSaved(true)
    } catch (error) {
      const { fields, rest } = splitServerErrors(error, apiFields)
      setFieldErrors(fields)
      setError(rest)
    } finally {
      setIsSaving(false)
    }
  }

  function showError(field) {
    return fieldErrors[field] && <p className="error">{fieldErrors[field]}</p>
  }

  return (
    <form className="checkout narrow" onSubmit={handleSubmit}>
      <h2>Профиль</h2>
      <p>
        Имя пользователя: <b>{user.username}</b>
      </p>
      <label>
        Имя
        <input name="first_name" value={form.first_name} onChange={handleChange} />
      </label>
      {showError('first_name')}
      <label>
        Фамилия
        <input name="last_name" value={form.last_name} onChange={handleChange} />
      </label>
      {showError('last_name')}
      <label>
        Электронная почта
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      {showError('email')}
      {error && <p className="error">{error}</p>}
      {saved && <p className="success">Изменения сохранены.</p>}
      <div className="cart-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Сохраняем…' : 'Сохранить'}
        </button>
      </div>
    </form>
  )
}

export default ProfilePage
