// auditLogService.js
const prisma = require('../config/db');

/**
 * Logs a system or user action for security and compliance tracking.
 * @param {number|null} userId User ID associated with action (null for system actions)
 * @param {string} action Description of action performed
 * @param {string} details JSON or string detailing the transaction properties
 * @param {string|null} ipAddress IP address of the request source
 * @returns {Promise<object>} Created AuditLog entry
 */
async function logAction(userId, action, details, ipAddress = null) {
  try {
    const log = await prisma.auditLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress
      }
    });
    return log;
  } catch (err) {
    console.error('Failed to log action in audit database:', err.message);
    return null;
  }
}

module.exports = {
  logAction
};
