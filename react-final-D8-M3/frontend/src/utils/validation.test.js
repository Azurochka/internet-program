import { describe, expect, it } from 'vitest'

import { validateCheckout, validateSignup } from './validation.js'

describe('проверка форм в браузере', () => {
  it('регистрация: короткий и цифровой пароль, неверная почта', () => {
    expect(validateSignup({ username: 'anna', email: 'anna', password: '123' })).toEqual({
      email: 'Введите адрес почты, например milana@mail.ru.',
      password: 'Пароль — не меньше 8 символов.',
    })
    expect(validateSignup({ username: 'anna', email: 'a@b.ru', password: '12345678' }).password)
      .toBe('Пароль не может состоять только из цифр.')
  })

  it('оформление: телефон и ФИО обязательны', () => {
    expect(Object.keys(validateCheckout({ full_name: ' ', phone: 'abc' }))).toEqual(['full_name', 'phone'])
    expect(validateCheckout({ full_name: 'Мария', phone: '+7 (913) 555-20-26' })).toEqual({})
  })
})
