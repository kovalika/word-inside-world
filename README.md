# World inside Word

Fullstack SPA-приложение — интерактивный путеводитель по странам.

## Стек
- **Backend:** Python, Django, Django REST Framework, JWT (simplejwt), SQLite
- **Frontend:** React 19, Vite, React Router, Axios, CSS

## Функции
- Каталог стран с поиском и сортировкой
- Карточка страны с описанием и отзывами
- Регистрация и вход (JWT)
- Отзывы и оценки (средний рейтинг пересчитывается автоматически)
- Избранное для авторизованных пользователей
- Личный кабинет

## Запуск

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver