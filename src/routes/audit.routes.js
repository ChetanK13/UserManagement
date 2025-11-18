const express = require('express');
const AuditController = require('../controllers/auditController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/audit/logs
router.get('/logs', authMiddleware, AuditController.getAuditLogs);

// GET /api/audit/resource/:resourceId
router.get('/resource/:resourceId', authMiddleware, AuditController.getAuditLogsByResource);

// GET /api/audit/export
router.get('/export', authMiddleware, AuditController.exportAuditLogs);

module.exports = router;
