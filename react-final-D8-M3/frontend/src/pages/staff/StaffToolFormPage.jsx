import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { api } from '../../api/client.js'
import { Field } from '../../components/Field.jsx'
import { ErrorMessage, Loading } from '../../components/StateMessage.jsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useFetch } from '../../hooks/useFetch.js'
import { fieldErrors } from '../../utils/fieldErrors.js'
import { validateTool } from '../../utils/validation.js'
import { UnitsSection } from './UnitsSection.jsx'

const EMPTY = {
  name: '', slug: '', category: '', brand: '', power_source: 'mains',
  price_per_day: '', deposit: '0', description: '', is_active: true,
}
const POWER = [['mains', 'Сетевой'], ['battery', 'Аккумуляторный'], ['petrol', 'Бензиновый'], ['manual', 'Ручной']]

export default function StaffToolFormPage() {
  const { id } = useParams()
  useDocumentTitle(id ? 'Инструмент — рабочее место' : 'Новый инструмент')
  const loadAll = useCallback(async (signal) => {
    const [categories, brands, tool] = await Promise.all([
      api.categories(signal), api.brands(signal), id ? api.staffTool(id, signal) : null,
    ])
    return { categories, brands, tool }
  }, [id])
  const { data, error, loading, retry } = useFetch(loadAll)

  if (error) return <ErrorMessage error={error} onRetry={error.status === 404 ? null : retry} />
  if (loading) return <Loading />
  return (
    <>
      <p><Link to="/staff/tools">← Все инструменты</Link></p>
      {/* key: при переходе к другому инструменту форма начинается заново с его данными */}
      <ToolForm key={id ?? 'new'} id={id} {...data} />
      {id && <UnitsSection toolId={id} />}
    </>
  )
}

function initialForm(tool) {
  if (!tool) return EMPTY
  return Object.fromEntries(Object.keys(EMPTY).map((key) => [key, tool[key] ?? EMPTY[key]]))
}

function ToolForm({ id, tool, categories, brands }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => initialForm(tool))
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(tool?.image ?? '')
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [saved, setSaved] = useState('')

  // временную ссылку на выбранный файл освобождаем, когда выбрали другой или ушли со страницы
  useEffect(() => () => {
    if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
  }, [preview])

  function choosePhoto(file) {
    setPhoto(file)
    setPreview(file ? URL.createObjectURL(file) : tool?.image ?? '')
  }

  function change(event) {
    const { name, type, value, checked } = event.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function submit(event) {
    event.preventDefault()
    const found = validateTool(form)
    setErrors(found)
    setSaved('')
    if (Object.keys(found).length || sending) return
    setSending(true)
    const body = new FormData()
    for (const [key, value] of Object.entries(form)) body.append(key, value)
    if (photo) body.append('image', photo)
    try {
      const tool = await api.saveTool(id, body)
      if (id) {
        setSaved('Сохранено.')
      } else {
        navigate(`/staff/tools/${tool.id}`, { replace: true })
      }
    } catch (failure) {
      setErrors({ ...fieldErrors(failure), form: failure.message })
    } finally {
      setSending(false)
    }
  }

  const input = (name, props = {}) => (
    <input id={name} name={name} value={form[name]} onChange={change} {...props} />
  )

  return (
    <>
      <h1>{id ? form.name || 'Инструмент' : 'Новый инструмент'}</h1>
      <form className="tool-form" onSubmit={submit} noValidate>
        <div className="tool-form-fields">
          <Field id="name" label="Название" error={errors.name}>{input('name')}</Field>
          <Field id="slug" label="Адрес (slug)" error={errors.slug} hint="Латиницей, например hammer-bosch-gbh2">
            {input('slug')}
          </Field>
          <Field id="category" label="Категория" error={errors.category}>
            <select id="category" name="category" value={form.category} onChange={change}>
              <option value="">—</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <Field id="brand" label="Производитель" error={errors.brand}>
            <select id="brand" name="brand" value={form.brand} onChange={change}>
              <option value="">—</option>
              {brands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <Field id="power_source" label="Питание" error={errors.power_source}>
            <select id="power_source" name="power_source" value={form.power_source} onChange={change}>
              {POWER.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field id="price_per_day" label="Цена за сутки, ₽" error={errors.price_per_day}>
            {input('price_per_day', { type: 'number', min: '1', step: '1' })}
          </Field>
          <Field id="deposit" label="Залог, ₽" error={errors.deposit}>
            {input('deposit', { type: 'number', min: '0', step: '1' })}
          </Field>
          <Field id="description" label="Описание" error={errors.description}>
            <textarea id="description" name="description" rows="4" value={form.description} onChange={change} />
          </Field>
          <label className="checkbox">
            <input type="checkbox" name="is_active" checked={form.is_active} onChange={change} /> Показывать в каталоге
          </label>
        </div>
        <div className="tool-form-photo">
          <Field id="image" label="Фото" error={errors.image}>
            <input id="image" type="file" accept="image/*" onChange={(event) => choosePhoto(event.target.files[0] ?? null)} />
          </Field>
          {preview ? <img className="tool-photo" src={preview} alt="Предпросмотр фото" />
            : <div className="tool-photo tool-image-empty">Нет фото</div>}
        </div>
        <div className="tool-form-actions">
          {errors.form && <p className="field-error" role="alert">{errors.form}</p>}
          {saved && <p className="success" role="status">{saved}</p>}
          <button className="button" type="submit" disabled={sending}>{sending ? 'Сохраняем…' : 'Сохранить'}</button>
        </div>
      </form>
    </>
  )
}
