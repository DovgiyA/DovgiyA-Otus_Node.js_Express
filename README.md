# Dev Diary API

REST API мини-дневника разработчика на Express + Mongoose.

## Требования

- Node.js 18+
- MongoDB (`localhost:27017`)

```bash
# запуск MongoDB (пример)
sudo systemctl start mongod
# или
mongod --dbpath /tmp/mongodb-data --port 27017 --bind_ip 127.0.0.1
```

## Установка и запуск

```bash
npm install
cp .env.example .env
npm run dev
```

Production:

```bash
npm run build
npm start
```

- API: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/docs`
- Health: `http://localhost:3000/health`

## Эндпоинты

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/entries` | Создать запись |
| GET | `/entries` | Список (фильтры, пагинация) |
| GET | `/entries/:id` | Получить запись |
| PATCH | `/entries/:id` | Обновить |
| DELETE | `/entries/:id` | Мягкое удаление |
| GET | `/stats` | Статистика (теги, даты, streak) |

Фильтры: `?tag=`, `?from=`, `?to=`, `?mood=`, `?q=`, `?page=`, `?limit=`, `?sort=`

## Пример запроса

```bash
curl -X POST http://localhost:3000/entries \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-06-01",
    "title": "Day one",
    "content": "# Hello",
    "mood": "good",
    "tags": ["express"],
    "notes": "Started",
    "links": [{"label": "Docs", "url": "https://expressjs.com"}]
  }'
```

## Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `MONGODB_URI` | URI MongoDB | — (обязательно) |
| `PORT` | Порт сервера | `3000` |
