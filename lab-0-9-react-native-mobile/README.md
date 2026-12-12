# Лабораторная №0.9 (бонусная) — мобильный клиент магазина на React Native (Expo)

* `shop/` — Django из №0.8 (история продолжается). Добавлено одно: `ALLOWED_HOSTS = ["*"] if DEBUG else []`,
  чтобы телефон мог обращаться к Django по IP компьютера.
* `shop-mobile/` — приложение на Expo SDK 58 (React Native 0.88, Expo Router), на JavaScript.
  Тот же API, что у веб-клиента `shop-react` из №0.8.

Отличие от методички одно. Каталог в №0.8 (задание 4) отдаётся по страницам, поэтому
`fetchProducts` в `src/api.js` просит `?page_size=100` и берёт `results`.

## Запуск (три окна терминала)

```powershell
cd shop
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py runserver 0.0.0.0:8000      # окно 1
```

```powershell
cd shop-mobile
npm install
npx expo start                               # окно 2: QR-код для Expo Go
```

Телефон с Expo Go — в той же сети Wi-Fi, что и компьютер, сканировать QR-код.
Адрес Django приложение берёт само из адреса Metro (`src/config.js`).

**Без телефона — эмулятор Android Studio.** В Android Studio: Device Manager → «+» → Pixel → Android 15.
Запустить эмулятор, затем (путь к SDK — `%LOCALAPPDATA%\Android\Sdk`, если не меняли):

```powershell
adb reverse tcp:8081 tcp:8081
adb reverse tcp:8000 tcp:8000
npx expo start --android                     # Expo Go поставится в эмулятор сам
```

Проверка (часть 12):

```powershell
npx expo lint          # без замечаний
npx expo-doctor        # 20/20 checks passed
```

## Учётные записи

Те же, что в №0.8 (база скопирована из №0.8): покупатель `vera` / `Vera-Pokupka-26`, администратор `admin` / `Ametist-Admin-26`.

## Что сделано (чек-лист)

- [x] Expo Go в эмуляторе Android открывает проект, Fast Refresh работает
- [x] Django на `0.0.0.0:8000`, `ALLOWED_HOSTS` для DEBUG
- [x] Каталог: загрузка, поиск, категории-«чипсы», «потянуть, чтобы обновить», фото с Django; карточка товара с кнопками внизу
- [x] Корзина со значком на вкладке, переживает перезапуск приложения (AsyncStorage)
- [x] Вход и регистрация в модальном окне, латинская клавиатура (`ascii-capable`) в логине и пароле; после входа из корзины — сразу оформление (`next=/checkout`); токены в SecureStore, вход сохраняется после перезапуска; выход
- [x] Регистрация с паролем `123` — ошибка валидаторов Django под формой
- [x] Оформление только после входа (`Stack.Protected`), ошибки под полями, клавиатура не закрывает поля (`FormScreen`)
- [x] Заказ №4 оформлен из приложения и виден в «Профиле» (и в admin panel Django)
- [x] `npx expo lint` и `npx expo-doctor` без ошибок, проект в Git
- [ ] (по желанию) APK и сценарий Maestro — не делались

## Что показать преподавателю вживую

* Часть 11 «сломать и починить»: `127.0.0.1` в `.env.local` на настоящем телефоне, `runserver` без `0.0.0.0`,
  пустой `ALLOWED_HOSTS`, текст вне `<Text>`, картинка без размера, `useEffect` вместо `useFocusEffect`
  в профиле, `npx expo install --check`. Откат — `git checkout`.
* Ответы на контрольные вопросы (часть 17) — по части 1 методички.
