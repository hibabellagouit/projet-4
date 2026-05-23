const authService = require('../services/authService');

async function register(req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username et password requis' });
  }
  try {
    const user = await authService.register(username, password);
    req.session.userId = user.id;
    req.session.username = user.username;
    res.status(201).json({ username: user.username });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Utilisateur déjà existant' });
    }
    throw err;
  }
}

async function login(req, res) {
  const { username, password } = req.body;
  const user = await authService.login(username, password);
  if (!user) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }
  req.session.userId = user.id;
  req.session.username = user.username;
  res.json({ username: user.username });
}

function logout(req, res) {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
}

function me(req, res) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Non authentifié' });
  }
  res.json({ username: req.session.username });
}

module.exports = { register, login, logout, me };
