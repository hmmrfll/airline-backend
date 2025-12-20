#!/bin/sh

echo "Waiting for PostgreSQL to be ready..."
until PGPASSWORD=$PG_PASSWORD psql -h "$PG_HOST" -U "$PG_USER" -d postgres -c '\q' 2>/dev/null; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done

echo "PostgreSQL is up!"

# Создаём базу данных если её нет
echo "Creating database if not exists..."
PGPASSWORD=$PG_PASSWORD psql -h "$PG_HOST" -U "$PG_USER" -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$PG_DATABASE'" | grep -q 1 || \
PGPASSWORD=$PG_PASSWORD psql -h "$PG_HOST" -U "$PG_USER" -d postgres -c "CREATE DATABASE $PG_DATABASE"

echo "Running migrations..."
npx sequelize-cli db:migrate

echo "Running seeds..."
npx sequelize-cli db:seed:all || echo "Seeds already applied or failed"

echo "Starting application..."
exec node dist/cmd/main.js

