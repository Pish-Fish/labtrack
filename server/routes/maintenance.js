// server/routes/maintenance.js
const express = require('express');
const router  = express.Router();
const {
  getLogs, createLog, getUpcoming,
} = require('../controllers/maintenanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',          getLogs);
router.get('/upcoming',  getUpcoming);
router.post('/',         authorize('ADMIN', 'TECHNICIAN'), createLog);

module.exports = router;
