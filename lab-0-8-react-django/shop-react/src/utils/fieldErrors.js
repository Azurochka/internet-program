// Ошибки DRF вида { "password": ["…", "…"] } → { password: "… …" } для полей формы.
// fieldMap переводит имена полей API в имена полей формы: { full_name: 'name' }.
// Возвращает ошибки полей и текст остальных ошибок (detail, items, …) или null.
export function splitServerErrors(error, fieldMap) {
  const data = error.data
  if (data === null || typeof data !== 'object' || typeof data.detail === 'string') {
    return { fields: {}, rest: error.message }
  }
  const fields = {}
  const rest = []
  for (const [apiField, messages] of Object.entries(data)) {
    const text = [].concat(messages).join(' ')
    if (apiField in fieldMap) {
      fields[fieldMap[apiField]] = text
    } else {
      rest.push(text)
    }
  }
  return { fields, rest: rest.length > 0 ? rest.join(' ') : null }
}
