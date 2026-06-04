# Журнал работ на строительном объекте

Веб-приложение для фиксации выполненных работ на объекте.

## Стек

| Слой | Технология |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Формы | React Hook Form + Zod |
| Backend | Node.js + Express + TypeScript |
| База данных | PostgreSQL 16 |
| Контейнеризация | Docker + Docker Compose |

**Почему такой стек:** Express — минимальный оверхед для REST API такого масштаба. React Hook Form даёт uncontrolled inputs без лишних ре-рендеров. Zod используется для валидации и на фронте, и на бэке — единая схема.

## Запуск

### Вариант 1: Docker Compose (рекомендуется)

```bash
docker compose up --build
```

Приложение доступно на [http://localhost:3000](http://localhost:3000)

### Вариант 2: локально

**Требования:** Node.js 20+, PostgreSQL 14+

```bash
# Terminal 1 — база данных
docker compose up -d postgres

# Terminal 2 — backend
cd server
npm install
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/work_journal npm run migrate
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/work_journal npm run dev

# Terminal 3 — frontend
cd client
npm install
npm run dev
```

Frontend: [http://localhost:5173](http://localhost:5173)  
Backend API: [http://localhost:3000/api](http://localhost:3000/api)

## Функциональность

- Список записей журнала с сортировкой по дате (↑↓) и фильтром по конкретной дате
- Добавление записи через форму с валидацией
- Редактирование существующей записи
- Удаление записи
- Справочник видов работ (таблица в БД, 10 предзаполненных позиций)

## API

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/work-types` | Справочник видов работ |
| GET | `/api/work-logs?date=YYYY-MM-DD&sort=asc\|desc` | Список записей |
| POST | `/api/work-logs` | Создать запись |
| PUT | `/api/work-logs/:id` | Обновить запись |
| DELETE | `/api/work-logs/:id` | Удалить запись |
