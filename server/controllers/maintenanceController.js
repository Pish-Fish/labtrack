// server/controllers/maintenanceController.js
const { PrismaClient } = require('@prisma/client');
const { logAudit }     = require('../middleware/auditLogger');

const prisma = new PrismaClient();

// GET /api/maintenance
async function getLogs(req, res) {
  try {
    const { assetId } = req.query;
    const logs = await prisma.maintenanceLog.findMany({
      where:   assetId ? { assetId } : {},
      include: {
        asset:       { select: { assetTag: true, name: true } },
        performedBy: { select: { name: true } },
      },
      orderBy: { performedAt: 'desc' },
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/maintenance/upcoming  — assets due within next 30 days
async function getUpcoming(req, res) {
  try {
    const in30Days = new Date();
    in30Days.setDate(in30Days.getDate() + 30);

    const assets = await prisma.asset.findMany({
      where: {
        nextMaintenanceAt: { lte: in30Days },
        status:            { not: 'DISPOSED' },
      },
      orderBy: { nextMaintenanceAt: 'asc' },
      include: { laboratory: { select: { name: true } } },
    });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/maintenance
async function createLog(req, res) {
  try {
    const { assetId, type, description, partsReplaced, cost, nextScheduledAt, outcome } = req.body;
    const normalizedOutcome = outcome === 'CANCELLED' ? 'CANCELLED' : 'DONE';

    const log = await prisma.maintenanceLog.create({
      data: {
        assetId,
        performedById:  req.user.id,
        type,
        description: normalizedOutcome === 'CANCELLED'
          ? `[CANCELLED] ${description}`
          : `[DONE] ${description}`,
        partsReplaced:  partsReplaced || null,
        cost:           cost          || null,
        nextScheduledAt: nextScheduledAt ? new Date(nextScheduledAt) : null,
      },
    });

    if (normalizedOutcome === 'DONE') {
      // Update the asset's maintenance timestamps
      await prisma.asset.update({
        where: { id: assetId },
        data: {
          lastMaintenanceAt: new Date(),
          nextMaintenanceAt: nextScheduledAt ? new Date(nextScheduledAt) : undefined,
          status:            'OPERATIONAL',
        },
      });
    } else {
      // Cancel the currently scheduled PM
      await prisma.asset.update({
        where: { id: assetId },
        data: { nextMaintenanceAt: null },
      });
    }

    await logAudit({
      userId: req.user.id,
      assetId,
      action: normalizedOutcome === 'DONE' ? 'MAINTENANCE_LOGGED' : 'MAINTENANCE_CANCELLED',
      details: req.body,
      req,
    });

    req.io.emit('maintenance:logged', log);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getLogs, getUpcoming, createLog };
