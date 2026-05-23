const express = require('express');
const session = require('express-session');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');

function createApp() {
  const app = express();
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
    })
  );
  app.use('/api', routes);
  app.get('/health', (_req, res) => res.json({ ok: true }));
  return app;
}

module.exports = { createApp };
