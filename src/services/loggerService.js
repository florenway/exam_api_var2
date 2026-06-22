const prisma = require('../config/database');

async function logEntityAction({ entityType, entityId, action, userId = null, details = null }) {
  return prisma.entityLog.create({
    data: {
      entityType,
      entityId,
      action,
      userId,
      details: details ? JSON.stringify(details) : null,
    },
  });
}

module.exports = { logEntityAction };
