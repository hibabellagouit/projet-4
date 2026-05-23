const express = require('express');
const multer = require('multer');
const authController = require('../controllers/authController');
const repoController = require('../controllers/repoController');
const { requireAuth } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = express.Router();

router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', authController.me);

router.post('/repos', requireAuth, repoController.create);
router.get('/repos', requireAuth, repoController.list);
router.post('/repos/:name/upload', requireAuth, upload.single('file'), repoController.upload);
router.get('/repos/:name/history', requireAuth, repoController.history);
router.post('/repos/:name/restore/:versionId', requireAuth, repoController.restore);

module.exports = router;
