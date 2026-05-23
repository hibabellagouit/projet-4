module.exports = {
  port: parseInt(process.env.API_PORT || '3000', 10),
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://gitmini:gitmini@localhost:5432/gitmini',
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret',
};
