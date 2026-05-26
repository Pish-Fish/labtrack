// server/controllers/assetController.js
const { PrismaClient } = require('@prisma/client');
const QRCode           = require('qrcode');
const { logAudit }     = require('../middleware/auditLogger');

const prisma = new PrismaClient();

// GET /api/assets/laboratories
async function getLaboratories(req, res) {
  try {
    const labs = await prisma.laboratory.findMany({
      select: { id: true, name: true, building: true, room: true },
      orderBy: [{ building: 'asc' }, { room: 'asc' }, { name: 'asc' }],
    });
    res.json(labs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/assets  — optional filters: status, type, laboratoryId, search
async function getAssets(req, res) {
  try {
    const { status, type, laboratoryId, search } = req.query;

    const where = {};
    if (status)       where.status       = status;
    if (type)         where.type         = type;
    if (laboratoryId) where.laboratoryId = laboratoryId;
    if (search) {
      where.OR = [
        { name:        { contains: search, mode: 'insensitive' } },
        { assetTag:    { contains: search, mode: 'insensitive' } },
        { brand:       { contains: search, mode: 'insensitive' } },
        { serialNumber:{ contains: search, mode: 'insensitive' } },
      ];
    }

    const assets = await prisma.asset.findMany({
      where,
      include: { laboratory: { select: { name: true, room: true } } },
      orderBy:  { assetTag: 'asc' },
    });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/assets/:id
async function getAsset(req, res) {
  try {
    const asset = await prisma.asset.findUnique({
      where:   { id: req.params.id },
      include: {
        laboratory:      true,
        maintenanceLogs: { orderBy: { performedAt: 'desc' }, take: 5 },
        transfers:       { orderBy: { transferredAt: 'desc' }, take: 5 },
      },
    });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    // Log scan event
    await logAudit({
      userId: req.user.id,
      assetId: asset.id,
      action: 'ASSET_VIEWED',
      details: { assetTag: asset.assetTag },
      req,
    });
    res.json(asset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/assets
async function createAsset(req, res) {
  try {
    const asset = await prisma.asset.create({ data: req.body });

    // Auto-generate QR code pointing to asset detail URL
    const qrData = JSON.stringify({ assetId: asset.id, assetTag: asset.assetTag });
    const qrCode = await QRCode.toDataURL(qrData);
    const updated = await prisma.asset.update({
      where: { id: asset.id },
      data:  { qrCode },
    });

    await logAudit({
      userId: req.user.id,
      assetId: asset.id,
      action: 'ASSET_CREATED',
      details: { assetTag: asset.assetTag, ...req.body },
      req,
    });

    // Notify all connected clients via Socket.io
    req.io.emit('asset:created', updated);

    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/assets/:id
async function updateAsset(req, res) {
  try {
    const before = await prisma.asset.findUnique({ where: { id: req.params.id } });
    if (!before) return res.status(404).json({ error: 'Asset not found' });

    const updated = await prisma.asset.update({
      where: { id: req.params.id },
      data:  req.body,
    });

    await logAudit({
      userId:  req.user.id,
      assetId: req.params.id,
      action:  'ASSET_UPDATED',
      details: { before, after: req.body },
      req,
    });

    req.io.emit('asset:updated', updated);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/assets/:id  (marks as DISPOSED rather than hard delete)
async function deleteAsset(req, res) {
  try {
    const asset = await prisma.asset.update({
      where: { id: req.params.id },
      data:  { status: 'DISPOSED' },
    });
    await logAudit({
      userId: req.user.id,
      assetId: req.params.id,
      action: 'ASSET_DISPOSED',
      details: { assetTag: asset.assetTag, status: 'DISPOSED' },
      req,
    });
    req.io.emit('asset:disposed', asset);
    res.json({ message: 'Asset marked as disposed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/assets/:id/qr  — returns the QR code image as base64 PNG
async function getQRCode(req, res) {
  try {
    const asset = await prisma.asset.findUnique({ where: { id: req.params.id } });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    let qrCode = asset.qrCode;
    if (!qrCode) {
      // Generate on-the-fly if missing
      const qrData = JSON.stringify({ assetId: asset.id, assetTag: asset.assetTag });
      qrCode = await QRCode.toDataURL(qrData);
      await prisma.asset.update({ where: { id: asset.id }, data: { qrCode } });
    }

    res.json({ assetTag: asset.assetTag, qrCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getLaboratories, getAssets, getAsset, createAsset, updateAsset, deleteAsset, getQRCode };
