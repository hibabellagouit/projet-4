const { createApp } = require('./app');
const config = require('./config');
const { initDb } = require('./db/pool');

async function main() {
  await initDb();
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Backend API sur le port ${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
