const { pool } = require('../db/pool');

async function createRepo(ownerId, name) {
  const { rows } = await pool.query(
    'INSERT INTO repositories (name, owner_id) VALUES ($1, $2) RETURNING id, name, owner_id, created_at',
    [name, ownerId]
  );
  return rows[0];
}

async function listRepos(ownerId) {
  const { rows } = await pool.query(
    'SELECT id, name, filename, created_at FROM repositories WHERE owner_id = $1 ORDER BY created_at DESC',
    [ownerId]
  );
  return rows;
}

async function getRepoByName(name) {
  const { rows } = await pool.query(
    'SELECT id, name, owner_id, filename FROM repositories WHERE name = $1',
    [name]
  );
  return rows[0] || null;
}

async function addVersion(repoId, filename, content) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO versions (repo_id, content, filename)
       VALUES ($1, $2, $3) RETURNING id, repo_id, filename, created_at`,
      [repoId, content, filename]
    );
    await client.query(
      'UPDATE repositories SET filename = $1 WHERE id = $2',
      [filename, repoId]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function getHistory(repoId) {
  const { rows } = await pool.query(
    `SELECT id, filename, created_at
     FROM versions WHERE repo_id = $1 ORDER BY created_at DESC`,
    [repoId]
  );
  return rows;
}

async function getVersion(versionId, repoId) {
  const { rows } = await pool.query(
    'SELECT id, content, filename, created_at FROM versions WHERE id = $1 AND repo_id = $2',
    [versionId, repoId]
  );
  return rows[0] || null;
}

async function restoreVersion(repoId, versionId) {
  const version = await getVersion(versionId, repoId);
  if (!version) return null;
  return addVersion(repoId, version.filename, version.content);
}

module.exports = {
  createRepo,
  listRepos,
  getRepoByName,
  addVersion,
  getHistory,
  restoreVersion,
};
