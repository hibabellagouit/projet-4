const repoService = require('../services/repoService');

async function create(req, res) {
  const { name } = req.body;
  if (!name || !/^[a-zA-Z0-9_-]+$/.test(name)) {
    return res.status(400).json({ error: 'Nom invalide (alphanum, _ -)' });
  }
  try {
    const repo = await repoService.createRepo(req.session.userId, name);
    res.status(201).json(repo);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Dépôt déjà existant' });
    }
    throw err;
  }
}

async function list(req, res) {
  const repos = await repoService.listRepos(req.session.userId);
  res.json(repos);
}

async function upload(req, res) {
  const repo = await repoService.getRepoByName(req.params.name);
  if (!repo) return res.status(404).json({ error: 'Dépôt introuvable' });
  if (repo.owner_id !== req.session.userId) {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Fichier requis' });
  }
  const version = await repoService.addVersion(
    repo.id,
    req.file.originalname,
    req.file.buffer
  );
  res.status(201).json(version);
}

async function history(req, res) {
  const repo = await repoService.getRepoByName(req.params.name);
  if (!repo) return res.status(404).json({ error: 'Dépôt introuvable' });
  if (repo.owner_id !== req.session.userId) {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  const versions = await repoService.getHistory(repo.id);
  res.json(versions);
}

async function restore(req, res) {
  const repo = await repoService.getRepoByName(req.params.name);
  if (!repo) return res.status(404).json({ error: 'Dépôt introuvable' });
  if (repo.owner_id !== req.session.userId) {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  const versionId = parseInt(req.params.versionId, 10);
  const restored = await repoService.restoreVersion(repo.id, versionId);
  if (!restored) {
    return res.status(404).json({ error: 'Version introuvable' });
  }
  res.json(restored);
}

module.exports = { create, list, upload, history, restore };
