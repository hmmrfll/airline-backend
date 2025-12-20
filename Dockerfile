FROM node:18-alpine

# Устанавливаем PostgreSQL client для healthcheck
RUN apk add --no-cache postgresql-client

WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем глобальные пакеты
RUN npm install -g sequelize-cli

# Устанавливаем все зависимости (включая devDependencies для сборки)
RUN npm install

# Копируем все остальные файлы
COPY . .

# Компилируем TypeScript
RUN npm run build

# Удаляем devDependencies после сборки (sequelize-cli остается т.к. он глобальный)
RUN npm prune --production

# Даём права на выполнение startup.sh
RUN chmod +x /app/startup.sh

EXPOSE 3001

# Используем startup script для миграций и запуска
CMD ["/app/startup.sh"]
