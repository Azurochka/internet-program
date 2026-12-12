# Лабораторная №0.8 — React + Django: REST API, JWT, заказы через сервер

Два проекта, у каждого своя история коммитов:

* `shop/` — магазин на Django из №0.3 (история продолжается). Добавлен REST API на DRF:
  каталог, регистрация и вход по JWT (SimpleJWT), заказы; CORS через `django-cors-headers`.
* `shop-react/` — продолжение №0.7 (история продолжается). json-server убран, данные берутся из Django
  через прокси Vite `/api → http://127.0.0.1:8000`.

Дополнения прошлых лаб перенесены, кроме двух. Промокод убран: суммы теперь считает сервер.
Проверка остатков в браузере тоже убрана: остатки проверяет `place_order` на сервере, а ошибка
показывается в форме.

## Запуск (два окна терминала)

```powershell
cd shop
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_catalog        # если база пустая
python manage.py runserver           # окно 1: http://127.0.0.1:8000
```

```powershell
cd shop-react
npm install
npm run dev                          # окно 2: http://localhost:5173
```

Проверка (часть 10):

```powershell
cd shop
python manage.py check
python manage.py test                # 26 тестов, OK
cd ..\shop-react
npm run lint
npm run build
```

## Учётные записи в локальной базе

`db.sqlite3` в Git не попадает, поэтому эти записи есть только в базе на этом компьютере.

| Имя | Пароль | Роль |
|---|---|---|
| `admin` | `Ametist-Admin-26` | администратор |
| `manager` | `Ametist-Manager-26` | менеджер (из №0.3) |
| `vera` | `Vera-Pokupka-26` | покупатель, зарегистрирована через React; есть заказ №3 |

## Что сделано (чек-лист)

- [x] DRF и SimpleJWT установлены, `requirements.txt` обновлён; API каталога открыт явно (`AllowAny`), остальное закрыто по умолчанию (`IsAuthenticated`)
- [x] `place_order(user, order_data, cart_lines)` принимает данные, а не форму; сайт на шаблонах работает (`form.cleaned_data`)
- [x] Тесты API: `orders/test_api.py`, `catalog/test_api.py`; всего 26 тестов
- [x] CORS: без настройки — ошибка в консоли; после `django-cors-headers` — заголовок `access-control-allow-origin: http://localhost:5173`, чужому источнику разрешение не выдаётся
- [x] React работает через прокси Vite, адреса API относительные, `.env.local` не в Git (`*.local` в `.gitignore`)
- [x] Регистрация и вход по JWT, токены в `localStorage` (`ametist-access` / `ametist-refresh`), заголовок `Authorization: Bearer …`; после F5 пользователь остаётся вошедшим; выход
- [x] `RequireAuth`: оформление, «Мои заказы», заказ и профиль требуют входа; после входа — возврат туда, куда шёл
- [x] Заказ создаётся через API и виден в admin panel и на сайте Django; нехватка товара — в форме; чужой заказ — «не найден»; подмена цены из консоли не работает (цены берёт сервер)
- [x] Фото товаров из Django, для товаров без фото — заглушка `public/no-image.svg`
- [x] Автоматическое обновление access: 401 → `token/refresh/` → повтор запроса (часть 8)
- [x] `npm run lint`, `npm run build`, `python manage.py test` без ошибок; оба репозитория закоммичены по частям
- [x] Самостоятельное задание 1–4 (каждое — отдельный коммит, в обоих репозиториях):
  1. Отмена заказа: `POST /api/orders/<id>/cancel/` вызывает `cancel_order` и отвечает 400, если заказ не «Новый»; два теста. В React — кнопка «Отменить заказ» на странице нового заказа, после отмены виден новый статус
  2. Ошибки под полями: `request` кладёт в ошибку `status` и исходный `data` ответа; `utils/fieldErrors.js` раскладывает ошибки DRF по полям регистрации и оформления, остальные выводятся строкой над формой
  3. Профиль: `/profile` — имя, фамилия, почта, сохранение через `PATCH /api/auth/me/` (`RetrieveUpdateAPIView`), тест. Имя и фамилия подставляются в поле «Имя» формы оформления
  4. Каталог с сервера по частям: `PageNumberPagination` по 8, `?search=` по названию и описанию, `?category=`, `?in_stock=1`, `?ordering=`. Параметры адреса каталога (`?q=…&category=…&stock=1&sort=…&page=2`) превращаются в параметры запроса к API. Категории берутся с `/api/catalog/categories/`. Смена фильтра открывает первую страницу, `?page=99` — «Такой страницы нет» со ссылкой на первую

### Заметки к заданию 4

* SQLite не умеет переводить кириллицу в нижний регистр, поэтому «МЫШЬ» не находила «Мышь».
  В `Product.save` заполняется поле `search_index` (название и описание в нижнем регистре), а
  `LowercaseSearchFilter` ищет по нему.
* Корзине, «Вы смотрели» и похожим товарам нужны товары не только с текущей страницы. Поэтому
  `CatalogProvider` по-прежнему загружает весь каталог одним запросом (`page_size=100`), а страница
  каталога запрашивает свою часть отдельно.

## Что показать преподавателю вживую

* Часть 8: временно `ACCESS_TOKEN_LIFETIME = timedelta(seconds=10)`, в Network видно `orders/ 401 → token/refresh/ 200 → orders/ 200`; испорченный refresh → страница входа. Вернуть 15 минут.
* Часть 9 «сломать и починить» (нет слеша в `/api/orders`, нет `AllowAny` у каталога, `RequireAuth` без `checking`) — на занятии, откат через `git checkout`.
* Токен на https://jwt.io: в нём `user_id`.
