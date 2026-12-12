// Проверки форм в браузере — те же правила, что на сервере. Сервер всё равно проверит ещё раз.

export function validateSignup(form) {
  const errors = {}
  if (!/^[\w.@+-]{1,150}$/.test(form.username)) errors.username = 'Логин: буквы, цифры и символы @ . + - _'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Введите адрес почты, например milana@mail.ru.'
  if (form.password.length < 8) errors.password = 'Пароль — не меньше 8 символов.'
  else if (/^\d+$/.test(form.password)) errors.password = 'Пароль не может состоять только из цифр.'
  return errors
}

export const PHONE = /^\+?[\d\s()-]{6,30}$/

export function validateCheckout(form) {
  const errors = {}
  if (!form.full_name.trim()) errors.full_name = 'Укажите, на кого оформить бронь.'
  if (!PHONE.test(form.phone)) errors.phone = 'Телефон: цифры, пробелы, скобки и дефисы, не меньше 6 символов.'
  return errors
}

export function validateTool(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Укажите название.'
  if (!/^[-a-zA-Z0-9_]+$/.test(form.slug)) errors.slug = 'Адрес: латинские буквы, цифры, дефис и подчёркивание.'
  if (!form.category) errors.category = 'Выберите категорию.'
  if (!form.brand) errors.brand = 'Выберите производителя.'
  if (!(Number(form.price_per_day) > 0)) errors.price_per_day = 'Цена за сутки должна быть больше нуля.'
  if (form.deposit === '' || !(Number(form.deposit) >= 0)) errors.deposit = 'Залог не может быть отрицательным.'
  return errors
}
