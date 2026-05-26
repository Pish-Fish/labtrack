// server/routes/assets.js
const express = require('express');
const router  = express.Router();
const {
  getLaboratories, getAssets, getAsset, createAsset, updateAsset, deleteAsset, getQRCode,
} = require('../controllers/assetController');
const { authenticate, authorize } = require('../middleware/auth');

// All asset routes require a valid JWT
router.use(authenticate);

router.get('/laboratories', getLaboratories);
router.get('/',           getAssets);
router.get('/:id',        getAsset);
router.get('/:id/qr',     getQRCode);
router.post('/',          authorize('ADMIN', 'TECHNICIAN'), createAsset);
router.put('/:id',        authorize('ADMIN', 'TECHNICIAN'), updateAsset);
router.delete('/:id',     authorize('ADMIN', 'TECHNICIAN'), deleteAsset);

module.exports = router;
