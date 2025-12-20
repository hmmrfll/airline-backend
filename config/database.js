require('dotenv').config();

const config = {
  username: process.env.PG_USER || process.env.DB_USER || 'postgres',
  password: process.env.PG_PASSWORD || process.env.DB_PASSWORD || 'postgres',
  database: process.env.PG_DATABASE || process.env.DB_NAME || 'airline_db',
  host: process.env.PG_HOST || process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT || process.env.DB_PORT || '5432'),
  dialect: 'postgres',
  logging: false,
};

module.exports = {
  development: config,
  production: config,
  test: config,
};

