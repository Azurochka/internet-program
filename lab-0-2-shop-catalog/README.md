# Лабораторная №0.2 — интернет-магазин на Django: каталог товаров

Проект `shop/`: приложения `accounts` (своя модель пользователя `accounts.User`) и `catalog`.
Каждый этап — отдельный коммит (`git log`). Магазин называется «Аметист», тема — фиолетовая.

## Запуск

```powershell
cd shop
venv\Scripts\Activate.ps1      # или: py -m venv venv; venv\Scripts\Activate.ps1; pip install -r requirements.txt
python manage.py migrate        # для пустой базы
python manage.py seed_catalog   # 20 товаров, повторный запуск дублей не создаёт
python manage.py runserver
python manage.py test catalog   # 6 тестов
```

Admin panel: http://127.0.0.1:8000/admin/ — `admin` / `Ametist-Admin-26`.

## Что сделано (чек-лист)

- [x] Отдельный проект со своим `venv`, `requirements.txt` (Django, Pillow)
- [x] `accounts.User(AbstractUser)` создан до первого `migrate`
- [x] `Category`, `Product`, `CheckConstraint product_price_positive`, admin с `list_editable`
- [x] Команда `seed_catalog` (идемпотентная: 20 → 0)
- [x] Общий `templates/base.html`, `static/css/shop.css`, заглушка `no-image.svg`, меню категорий через контекстный процессор
- [x] Список (все / по категории), страница товара, скрытые товары — 404
- [x] У всех 20 товаров реальные фото со свободными лицензиями (`media/products/`); без фото показывается заглушка
- [x] Поиск через `search_index` (кириллица без учёта регистра), 4 сортировки, по 8 на странице, `{% querystring %}`
- [x] `python manage.py test catalog` — 6 тестов OK
- [x] `media/` и `db.sqlite3` в `.gitignore`

## Фотографии товаров

Реальные фото со свободными лицензиями (StockSnap — CC0, Wikimedia Commons — CC0 / CC BY / CC BY-SA),
лежат в `shop/media/products/` (папка `media/` не в git, как и положено загружаемым файлам).

| Товар | Автор | Лицензия | Ссылка |
|---|---|---|---|
| Клавиатура механическая | Thanasis Termitzoglou | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:Mechanical_keyboard_example.jpg) |
| Клавиатура проводная офисная | Jeffrey Betts | CC0 | [источник](https://stocksnap.io/photo/computer-keyboard-GDIB3UOGXB) |
| Комплект клавиатура + мышь | Design by Matt | CC0 | [источник](https://stocksnap.io/photo/home-office-QUU0AQABSN) |
| Мышь беспроводная | Jacek Halicki | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:2023_Mysz_komputerowa_Logitech_G903_Lightspeed.jpg) |
| Монитор 22" офисный | Raimond Spekking | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:BenQ_FP93GX-9247.jpg) |
| Монитор 24" IPS Full HD | Lucasbosch | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:EIZO_Foris_FG2421_VGA_computer_monitor_displaying_test_pattern.png) |
| Монитор 27" IPS 2K | Masahiko OHKUBO | CC BY 2.0 | [источник](https://commons.wikimedia.org/wiki/File:DiRT_Rally_%E3%82%924K_HD%E3%81%A7%E3%83%99%E3%83%B3%E3%83%81%E3%83%9E%E3%83%BC%E3%82%AF_-Lenovo_ThinkCentre_M75q-1_Tiny_%2B_135W_AC_Adapter-_(50065100496).jpg) |
| Монитор 32" VA 4K | FASTILY | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:Samsung_Monitor_1_2018-12-18.jpg) |
| SSD 1 ТБ M.2 NVMe | D-Kuru | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:Samsung_980_PRO_PCIe_4.0_NVMe_SSD_1TB-top_PNr%C2%B00915.jpg) |
| SSD 512 ГБ M.2 NVMe | Jacek Halicki | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:2023_Nap%C4%99d_Samsung_970_EVO_Plus_250GB_(1).jpg) |
| Внешний диск 2 ТБ | Coyau | CC BY-SA 3.0 | [источник](https://commons.wikimedia.org/wiki/File:Blue_external_USB_hard_drive_04.jpg) |
| Флешка 64 ГБ USB 3.2 | Dmitry Makeev | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:Kingston_Technology_DataTraveler_G4_USB_flash_drive_USB_3.0_32_Gb.jpg) |
| Ноутбук 13" для учёбы | Lauren Mancke | CC0 | [источник](https://stocksnap.io/photo/macbook-laptop-F7OLW2SG0C) |
| Ноутбук 14" Core i3 | Marc Chouinard | CC0 | [источник](https://stocksnap.io/photo/macbook-laptop-DUAHA1V312) |
| Ноутбук 15,6" Core i5 | Negative Space | CC0 | [источник](https://stocksnap.io/photo/macbook-laptop-UNB7V2H5L4) |
| Ноутбук 16" Core i7 | Lisa Fotios | CC0 | [источник](https://stocksnap.io/photo/laptop-desk-JCXQS3IVWD) |
| Wi-Fi адаптер USB | RIGHTXD | CC0 | [источник](https://commons.wikimedia.org/wiki/File:Wi-Fi_Dongle_By_TP-LINK.jpg) |
| Wi-Fi роутер двухдиапазонный | Dinkun Chen | CC BY-SA 4.0 | [источник](https://commons.wikimedia.org/wiki/File:ASUS_Wi-Fi_ROUTER_TUF_6500.jpg) |
| Коммутатор 8 портов 1 Гбит/с | Zuzu | CC BY-SA 3.0 | [источник](https://commons.wikimedia.org/wiki/File:Netgear_ProSafe_8_Port_Gigabit_Switch_GS108_front.jpeg) |
| Сетевой кабель 5 м | Mx. Granger | CC0 | [источник](https://commons.wikimedia.org/wiki/File:CAT8_cable_1.jpg) |
