const { Pool } = require('pg');
const config = require('../config');

const pool = new Pool({ connectionString: config.databaseUrl });

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(64) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS repositories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(128) UNIQUE NOT NULL,
      owner_id INTEGER NOT NULL REFERENCES users(id),
      filename VARCHAR(255),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS versions (
      id SERIAL PRIMARY KEY,
      repo_id INTEGER NOT NULL REFERENCES repositories(id) ON DELETE CASCADE,
      content BYTEA NOT NULL,
      filename VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

module.exports = { pool, initDb };
