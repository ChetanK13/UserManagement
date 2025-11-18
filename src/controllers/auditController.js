const { AuditService } = require('../services/auditService');

class AuditController {
  static async getAuditLogs(req, res, next) {
    try {
      const { userId, action, resource, startDate, endDate, page, limit } = req.query;
      const filters = {
        userId,
        action,
        resource,
        startDate,
        endDate,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      };

      const result = await AuditService.getAuditLogs(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogsByResource(req, res, next) {
    try {
      const { resourceId } = req.params;

      const result = await AuditService.getAuditLogsByResource(resourceId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async exportAuditLogs(req, res, next) {
    try {
      const { userId, action, resource, startDate, endDate, format = 'json' } = req.query;
      const filters = { userId, action, resource, startDate, endDate };

      const result = await AuditService.exportAuditLogs(filters);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="audit-logs.csv"');
        
        const csv = [
          ['Timestamp', 'User ID', 'Action', 'Resource', 'Resource ID', 'IP Address'].join(','),
          ...result.data.map(log => 
            [log.createdAt, log.userId, log.action, log.resource, log.resourceId, log.ipAddress].join(',')
          ),
        ].join('\n');

        res.send(csv);
      } else {
        res.status(200).json(result);
      }
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuditController;
