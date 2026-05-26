// server/routes/audit.js
const express = require('express');
const router  = express.Router();
const { getLogs, deleteLog, clearLogs } = require('../controllers/auditController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', authorize('ADMIN', 'DEPT_HEAD'), getLogs);
router.delete('/:id', authorize('ADMIN'), deleteLog);
router.delete('/', authorize('ADMIN'), clearLogs);

module.exports = router;
