const logAudit = async (userId, action, resource, resourceId, changes = null, req = null) => {
  try {
    const AuditLog = require('../models/AuditLog');
    
    await AuditLog.create({
      userId,
      action,
      resource,
      resourceId,
      changes,
      metadata: {
        timestamp: new Date().toISOString(),
      },
      ipAddress: req?.ip || null,
      userAgent: req?.get('user-agent') || null,
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
};

module.exports = {
  logAudit,
};
