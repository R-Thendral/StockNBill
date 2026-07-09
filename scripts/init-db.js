const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'stocknbill',
    multipleStatements: true
  };

  const connection = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.query(`USE \`${dbConfig.database}\``);

  const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed.sql'), 'utf8');

  const adminHash = await bcrypt.hash('admin123', 10);
  const cashierHash = await bcrypt.hash('cashier123', 10);

  const seedWithHashes = seedSql
    .replace('$2a$10$EpPceEMdLsPL64/VQjhfWeG5EjFzJqfihns8EH4OZ0fI9hjV3C1iK', adminHash)
    .replace('$2a$10$NLtfQ3qSkU4oGHmWQO9w3OxllsDbS7hKAboFbnV2PLMQ0vvbTKQ7G', cashierHash);

  await connection.query(schemaSql);
  await connection.query(seedWithHashes);

  console.log('Database initialized successfully.');
  await connection.end();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
