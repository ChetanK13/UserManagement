const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

class AuditService {
  // Get audit logs
  static async getAuditLogs(filters = {}) {
    try {
      const { 
        userId, 
        action, 
        resource, 
        startDate, 
        endDate, 
        page = 1, 
        limit = 20 
      } = filters;

      const where = {};

      if (userId) where.userId = userId;
      if (action) where.action = action;
      if (resource) where.resource = resource;

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt[require('sequelize').Op.gte] = new Date(startDate);
        if (endDate) where.createdAt[require('sequelize').Op.lte] = new Date(endDate);
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await AuditLog.findAndCountAll({
        where,
        include: [
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
        offset,
        limit,
        order: [['createdAt', 'DESC']],
      });

      return {
        success: true,
        data: rows,
        pagination: {
          total: count,
          page,
          limit,
          pages: Math.ceil(count / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  // Get audit logs by resource
  static async getAuditLogsByResource(resourceId) {
    try {
      const logs = await AuditLog.findAll({
        where: { resourceId },
        include: [
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      return {
        success: true,
        data: logs,
      };
    } catch (error) {
      throw error;
    }
  }

  // Export audit logs
  static async exportAuditLogs(filters = {}) {
    try {
      const { userId, action, resource, startDate, endDate } = filters;

      const where = {};
      if (userId) where.userId = userId;
      if (action) where.action = action;
      if (resource) where.resource = resource;

      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt[require('sequelize').Op.gte] = new Date(startDate);
        if (endDate) where.createdAt[require('sequelize').Op.lte] = new Date(endDate);
      }

      const logs = await AuditLog.findAll({
        where,
        include: [
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      return {
        success: true,
        data: logs,
        count: logs.length,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Set up associations
const setupAuditAssociations = () => {
  AuditLog.belongsTo(User, { foreignKey: 'userId' });
};

module.exports = { AuditService, setupAuditAssociations };
