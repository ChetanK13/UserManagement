const Permission = require('../models/Permission');
const { excludeDeleted } = require('../utils/softDeleteHelper');

class PermissionService {
  // Get all permissions
  static async getPermissions(filters = {}) {
    try {
      const { category, resource, search, page = 1, limit = 20 } = filters;
      const where = excludeDeleted();

      if (category) where.category = category;
      if (resource) where.resource = resource;

      if (search) {
        where[require('sequelize').Op.or] = [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await Permission.findAndCountAll({
        where,
        offset,
        limit,
        order: [['category', 'ASC'], ['resource', 'ASC'], ['action', 'ASC']],
      });

      // Group by category
      const grouped = {};
      rows.forEach(perm => {
        if (!grouped[perm.category]) {
          grouped[perm.category] = [];
        }
        grouped[perm.category].push(perm);
      });

      return {
        success: true,
        data: rows,
        grouped,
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

  // Get permissions by category
  static async getPermissionsByCategory(category) {
    try {
      const permissions = await Permission.findAll({
        where: excludeDeleted({ category }),
        order: [['resource', 'ASC'], ['action', 'ASC']],
      });

      return {
        success: true,
        data: permissions,
      };
    } catch (error) {
      throw error;
    }
  }

  // Seed default permissions
  static async seedDefaultPermissions() {
    try {
      const defaultPermissions = [
        // User Management
        { name: 'Create User', resource: 'user', action: 'create', category: 'user_management', description: 'Create new user' },
        { name: 'View User', resource: 'user', action: 'view', category: 'user_management', description: 'View user details' },
        { name: 'Edit User', resource: 'user', action: 'edit', category: 'user_management', description: 'Edit user information' },
        { name: 'Delete User', resource: 'user', action: 'delete', category: 'user_management', description: 'Delete user' },
        { name: 'Bulk Import Users', resource: 'user', action: 'bulk_import', category: 'user_management', description: 'Import users in bulk' },

        // Role Management
        { name: 'Create Role', resource: 'role', action: 'create', category: 'role_management', description: 'Create new role' },
        { name: 'View Role', resource: 'role', action: 'view', category: 'role_management', description: 'View role details' },
        { name: 'Edit Role', resource: 'role', action: 'edit', category: 'role_management', description: 'Edit role' },
        { name: 'Delete Role', resource: 'role', action: 'delete', category: 'role_management', description: 'Delete role' },
        { name: 'Assign Permissions', resource: 'role', action: 'assign_permissions', category: 'role_management', description: 'Assign permissions to role' },

        // Department Management
        { name: 'Create Department', resource: 'department', action: 'create', category: 'department_management', description: 'Create new department' },
        { name: 'View Department', resource: 'department', action: 'view', category: 'department_management', description: 'View department details' },
        { name: 'Edit Department', resource: 'department', action: 'edit', category: 'department_management', description: 'Edit department' },
        { name: 'Delete Department', resource: 'department', action: 'delete', category: 'department_management', description: 'Delete department' },

        // System Settings
        { name: 'View Audit Logs', resource: 'audit', action: 'view', category: 'system_settings', description: 'View audit logs' },
        { name: 'Export Logs', resource: 'audit', action: 'export', category: 'system_settings', description: 'Export audit logs' },
      ];

      for (const perm of defaultPermissions) {
        await Permission.findOrCreate({
          where: { resource: perm.resource, action: perm.action },
          defaults: perm,
        });
      }

      return {
        success: true,
        message: 'Default permissions seeded successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = PermissionService;
