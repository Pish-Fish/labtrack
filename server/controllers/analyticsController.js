// server/controllers/analyticsController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/analytics/summary — dashboard metrics
async function getSummary(req, res) {
  try {
    const [total, operational, underMaintenance, critical, missing, upcomingPM] =
      await Promise.all([
        prisma.asset.count({ where: { status: { not: 'DISPOSED' } } }),
        prisma.asset.count({ where: { status: 'OPERATIONAL' } }),
        prisma.asset.count({ where: { status: 'UNDER_MAINTENANCE' } }),
        prisma.asset.count({ where: { status: 'CRITICAL' } }),
        prisma.asset.count({ where: { status: 'MISSING' } }),
        prisma.asset.count({
          where: {
            nextMaintenanceAt: { lte: new Date(Date.now() + 30 * 86400 * 1000) },
            status:            { not: 'DISPOSED' },
          },
        }),
      ]);

    // Count by asset type
    const byType = await prisma.asset.groupBy({
      by:     ['type'],
      _count: { type: true },
      where:  { status: { not: 'DISPOSED' } },
    });

    // Recent maintenance logs (last 7)
    const recentMaintenance = await prisma.maintenanceLog.findMany({
      orderBy: { performedAt: 'desc' },
      take:    7,
      include: { asset: { select: { assetTag: true, name: true } } },
    });

    res.json({
      totals: { total, operational, underMaintenance, critical, missing, upcomingPM },
      byType: byType.map(b => ({ type: b.type, count: b._count.type })),
      recentMaintenance,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getSummary };
