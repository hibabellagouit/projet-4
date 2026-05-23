const bcrypt = require('bcryptjs');
const { pool } = require('../db/pool');

async function register(username, password) {
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
    [username, hash]
  );
  return rows[0];
}

async function login(username, password) {
  const { rows } = await pool.query(
    'SELECT id, username, password_hash FROM users WHERE username = $1',
    [username]
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return null;
  }
  return { id: user.id, username: user.username };
}

module.exports = { register, login };
