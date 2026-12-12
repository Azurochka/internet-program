# Лабораторная №0.7 — маршрутизация и контекст: React Router, страницы магазина

Проект `shop-react/` — продолжение №0.6 (история коммитов продолжается). Каталог и корзина
вынесены в контексты, магазин разбит на страницы React Router 8 (`react-router`, без `-dom`).
Дополнения прошлых лаб перенесены: старая цена, `Footer` (в `Layout`), количество с клавиатуры
(`setQuantity` в `CartProvider`), промокод, бесплатная доставка, заготовки карточек, похожие товары
(теперь ссылки), проверка остатков перед заказом (в `CheckoutPage`). Фильтры из `sessionStorage`
(задание 2 №0.6) заменены параметрами адреса — так требует часть 5.

## Запуск (два окна терминала)

```powershell
cd shop-react
npm install
npm run api          # окно 1: json-server на http://localhost:3001
npm run dev          # окно 2: http://localhost:5173
npm run lint
npm run build
```

Часть 6 (SPA на «настоящем» сервере): после `npm run build`

```powershell
python -m http.server 8080 --directory dist
```

`http://localhost:8080/` работает, а F5 на `/products/2` даёт 404; `npm run preview` — работает.

## Что сделано (чек-лист)

- [x] `CatalogProvider` / `CartProvider`, хуки `useCatalog()` / `useCart()` с понятной ошибкой вне провайдера; `ProductList` корзину не передаёт
- [x] Маршруты `/`, `/products/:productId`, `/cart`, `/checkout`, `/orders/:orderId`, `*` внутри каркаса `Layout` с `<Outlet />`
- [x] Шапка с `NavLink` (активная подсвечена), прокрутка в начало при смене страницы
- [x] Товар открывается по прямому адресу и после F5; «Товар не найден»; «Страница не найдена»
- [x] Путь «каталог → товар → корзина → оформление → заказ»; `replace` — «Назад» не ведёт на оформление; пустая корзина на `/checkout` → `/cart`
- [x] Фильтры в адресе (`?q=…&category=…&stock=1&sort=…`), поиск с `replace`
- [x] Неиспользуемые `.layout`, `.header-cart`, `.details-close` удалены из `App.css`
- [x] `npm run lint` и `npm run build` без ошибок и предупреждений
- [x] Самостоятельное задание 1–4 (каждое — отдельный коммит):
  1. Хук `src/hooks/useDocumentTitle.js`: «(2) Корзина — Аметист», «Мышь беспроводная Defender — Аметист», «Страница не найдена — Аметист»
  2. Хлебные крошки «Каталог / Периферия / Мышь…», категория ведёт на `/?category=…` (через `filtersToSearchParams` и `URLSearchParams`)
  3. Постраничный вывод по 4 товара, `?page=2`; смена фильтра — первая страница; `?page=abc` → первая, `?page=99` → последняя (как `Paginator.get_page` в Django)
  4. «Вы смотрели» — последние 4 товара без повторов в `localStorage` (`ametist-recent`)

## Что показать преподавателю вживую

* Часть 7 «сломать и починить» (`<a>` вместо `<Link>`, без `BrowserRouter`, без `CartProvider`,
  `:id` вместо `:productId`) — на занятии, откат `git checkout`.
* React Developer Tools: дерево `CatalogProvider → CartProvider → App`, у `ProductCard` в hooks — Context.
* Тестовые заказы из `db.json` убираются: `git checkout -- db.json`.
