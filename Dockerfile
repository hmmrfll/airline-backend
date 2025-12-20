FROM node:18-alpine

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

EXPOSE 3001

# Запускаем миграции, сиды и приложение
CMD ["npm", "run", "start:prod"]
