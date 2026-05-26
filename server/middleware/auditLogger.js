// server/middleware/auditLogger.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Call this helper inside any controller to write an audit entry
async function logAudit({ userId, assetId, action, details, req }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId:    userId  || null,
        assetId:   assetId || null,
        action,
        details:   details ?? null,
        ipAddress: req?.ip || null,
      },
    });
  } catch (err) {
    // Never crash the main request over a log failure
    console.error('Audit log error:', err.message);
  }
}

module.exports = { logAudit };
