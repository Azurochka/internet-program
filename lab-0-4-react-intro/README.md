# Лабораторная №0.4 — React с нуля: Node.js, Vite, первый проект

Проект `shop-react/` — витрина «Аметист» на React 19 + Vite 8 (Node.js 24 LTS, npm 11).
История в `git log`: заготовка → витрина → по коммиту на каждый пункт самостоятельного задания.

## Запуск

```powershell
cd shop-react
npm install          # если нет папки node_modules
npm run dev          # http://localhost:5173
npm run lint         # oxlint, 0 ошибок и предупреждений
npm run build        # сборка в dist/
npm run preview      # http://localhost:4173 — просмотр сборки
```

## Что сделано (чек-лист)

- [x] Node.js 24 LTS и npm 11 (`node -v`, `npm -v`)
- [x] Проект создан `npm create vite@latest shop-react -- --template react --no-immediate`
- [x] Демо-страница заменена витриной: `src/components/Header.jsx`, `ProductList.jsx`, `ProductCard.jsx`, данные в `src/data/products.js`
- [x] Карточки через `map` с `key={product.id}`; у товара без остатка «Нет в наличии» и неактивная кнопка
- [x] «В корзину» на `useState`, больше остатка положить нельзя
- [x] `npm run lint` без ошибок, `npm run build` проходит, `npm run preview` открывает сборку
- [x] Git: `node_modules` и `dist` не закоммичены, `package-lock.json` закоммичен
- [x] Самостоятельное задание 1–5:
  1. +4 товара, новая категория «Аудио»
  2. `oldPrice` у трёх товаров: зачёркнутая старая цена и плашка «−N%» (`Math.round`)
  3. `Footer` с `shopName` и `year` («© 2026 Аметист»)
  4. В шапке «из них в наличии: N» (`filter(...).length`)
  5. Сортировка по возрастанию цены в `App` через `toSorted`

### Почему `toSorted`, а не `sort` (пункт 5)

`products` — массив из модуля `products.js`, его получают все, кто импортирует модуль.
`sort` переставляет элементы **в том же массиве**, то есть при каждой отрисовке `App` менял бы
общие данные, которые компонент должен только читать (как props). `toSorted` делает **копию**
и сортирует её, исходный массив остаётся как был — поэтому в `App` используется он.

## Что показать преподавателю вживую

* Разница между «Исходным кодом страницы» (Ctrl+U: пустой `<div id="root"></div>`) и вкладкой Elements (вся разметка, созданная JavaScript).
* React Developer Tools: дерево App → Header, ProductList → ProductCard, props и state выбранной карточки.
* Часть 6 «Сломать и починить» — ошибки вносятся и исправляются на занятии.
