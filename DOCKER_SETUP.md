# Docker Setup Guide

## Быстрый старт

### 1. Создайте .env файл в корне backend:

```env
# Database Configuration
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=postgres
PG_DATABASE=airline_db

# Container Names
PG_CONTAINER_NAME=psql-airline
BACKEND_CONTAINER_NAME=api-airline

# Backend Configuration
BACKEND_PORT=3001
BACKEND_HOST=0.0.0.0

# Server URLs
SERVER_URL=http://localhost:3001

# Telegram Bot (optional - оставьте пустым если не используете)
BOT_TOKEN=
MINI_APP_URL=
```

### 2. Запустите Docker Compose:

```bash
# Запустить все сервисы
docker compose up -d

# Посмотреть логи
docker compose logs -f

# Остановить сервисы
docker compose down

# Пересобрать и запустить
docker compose up -d --build
```

### 3. Что происходит при запуске:

1. **Сборка образа** (Dockerfile):
   - Устанавливает Node.js 18 Alpine
   - Устанавливает PostgreSQL client
   - Устанавливает npm зависимости
   - Компилирует TypeScript → dist/
   - Удаляет devDependencies для уменьшения размера

2. **Startup script** (startup.sh):
   - Ждёт готовности PostgreSQL
   - Создаёт базу данных если её нет
   - Запускает миграции (`npx sequelize-cli db:migrate`)
   - Запускает сиды (`npx sequelize-cli db:seed:all`)
   - Запускает приложение (`node dist/cmd/main.js`)

### 4. Проверка работы:

```bash
# Проверить статус контейнеров
docker ps

# Проверить логи backend
docker logs api-airline -f

# Проверить логи PostgreSQL
docker logs psql-airline -f

# Зайти внутрь контейнера
docker exec -it api-airline sh

# Проверить базу данных
docker exec -it psql-airline psql -U postgres -d airline_db -c "\dt"
```

### 5. Тестирование API:

```bash
# Проверить здоровье сервера
curl http://localhost:3001/health

# Получить список аэропортов
curl http://localhost:3001/api/airports

# Получить список рейсов
curl http://localhost:3001/api/flights
```

## Структура файлов

```
backend/
├── Dockerfile           # Конфигурация Docker образа
├── docker-compose.yml   # Оркестрация сервисов
├── startup.sh          # Скрипт запуска (миграции + старт)
├── .dockerignore       # Исключения при копировании в образ
├── .env                # Переменные окружения (создайте сами)
└── migrations/         # SQL миграции
    └── seeders/        # Начальные данные
```

## Troubleshooting

### Ошибка "Cannot find module '/app/dist/cmd/main.js'"
- Убедитесь что TypeScript компилируется: `RUN npm run build` выполняется в Dockerfile
- Проверьте что есть файл `tsconfig.json`

### База данных не создаётся
- Проверьте что PostgreSQL запущен: `docker ps | grep psql-airline`
- Проверьте логи: `docker logs psql-airline`
- Проверьте переменные в .env файле

### Миграции не применяются
- Проверьте что файлы миграций существуют в `migrations/`
- Проверьте конфигурацию Sequelize в `config/database.js`
- Запустите миграции вручную: `docker exec -it api-airline npx sequelize-cli db:migrate`

### Контейнер постоянно перезапускается
- Смотрите логи: `docker logs api-airline -f`
- Проверьте что все зависимости установлены
- Проверьте что startup.sh имеет права на выполнение

## Полезные команды

```bash
# Пересоздать всё с нуля
docker compose down -v
docker compose up -d --build

# Сбросить базу данных
docker exec -it api-airline npx sequelize-cli db:drop
docker exec -it api-airline npx sequelize-cli db:create
docker exec -it api-airline npx sequelize-cli db:migrate
docker exec -it api-airline npx sequelize-cli db:seed:all

# Посмотреть размер образов
docker images | grep airline

# Очистить неиспользуемые образы
docker image prune -a
```

