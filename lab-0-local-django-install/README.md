# Лабораторная №0 — установка Django и первые шаги (helpdesk)

Проект: `helpdesk/` (Python 3.12, Django 6.1, SQLite).

## Запуск (Windows, PowerShell)

```powershell
cd helpdesk
venv\Scripts\Activate.ps1      # если venv нет: py -3.12 -m venv venv; затем pip install -r requirements.txt
python manage.py runserver
```

* http://127.0.0.1:8000/hello/ — текстовая страница
* http://127.0.0.1:8000/tickets/ — список заявок из базы через шаблон
* http://127.0.0.1:8000/admin/ — admin panel на русском, логин `admin`, пароль `Ametist-Admin-26`

## Что сделано (чек-лист)

- [x] Python 3.12, виртуальное окружение `venv`, Django установлен в него, `requirements.txt`
- [x] `django-admin startproject config .`, `LANGUAGE_CODE = "ru-ru"`, `TIME_ZONE = "Asia/Novosibirsk"`
- [x] Приложение `helpdesk`, модель `Ticket` (TextChoices-статус), миграция `0001_initial` применена
- [x] Admin panel: список, фильтр по статусу, поиск; заведено 4 заявки (проектор, Wi-Fi в читальном зале, доступ к 1С, замена картриджа) (проектор, Wi-Fi в читальном зале, доступ к 1С, замена картриджа)
- [x] Одна заявка создана через `python manage.py shell` («Не работает проектор в 214»)
- [x] `/hello/` и `/tickets/` работают, `.gitignore` создан
