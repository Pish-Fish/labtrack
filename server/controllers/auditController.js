// server/controllers/auditController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getLogs(req, res) {
  try {
    const { assetId, userId, limit = 50 } = req.query;
    const logs = await prisma.auditLog.findMany({
      where: {
        ...(assetId && { assetId }),
        ...(userId  && { userId  }),
      },
      include: {
        user:  { select: { name: true, email: true } },
        asset: { select: { assetTag: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take:    parseInt(limit),
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteLog(req, res) {
  try {
    await prisma.auditLog.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function clearLogs(req, res) {
  try {
    await prisma.auditLog.deleteMany({});
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getLogs, deleteLog, clearLogs };
