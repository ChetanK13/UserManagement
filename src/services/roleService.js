const Role = require('../models/Role');
const RolePermission = require('../models/RolePermission');
const Permission = require('../models/Permission');
const { logAudit } = require('../utils/audit');

class RoleService {
  // Create new role
  static async createRole(roleData, req) {
    try {
      const { name, description, level, parentRoleId, permissions } = roleData;

      // Check if role name exists
      const existingRole = await Role.findOne({ where: { name } });
      if (existingRole) {
        throw { status: 400, message: 'Role name already exists' };
      }

      const role = await Role.create({
        name,
        description,
        level: level || 0,
        parentRoleId,
      });

      // Assign permissions if provided
      if (permissions && permissions.length > 0) {
        await Promise.all(
          permissions.map(permissionId =>
            RolePermission.create({ roleId: role.id, permissionId })
          )
        );
      }

      await logAudit(req.user?.userId, 'CREATE', 'role', role.id, { role }, req);

      return {
        success: true,
        message: 'Role created successfully',
        data: role,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all roles
  static async getRoles(filters = {}) {
    try {
      const { organizationId, search, page = 1, limit = 10 } = filters;
      const where = excludeDeleted();

      if (organizationId) {
        where.organizationId = organizationId;
      }

      if (search) {
        where[require('sequelize').Op.or] = [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await Role.findAndCountAll({
        where,
        include: [
          {
            model: Permission,
            attributes: ['id', 'name', 'resource', 'action'],
            through: { attributes: [] },
          },
        ],
        offset,
        limit,
        order: [['level', 'ASC'], ['name', 'ASC']],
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

  // Get role by id
  static async getRoleById(roleId) {
    try {
      const role = await Role.findOne({
        where: excludeDeleted({ id: roleId }),
        include: [
          {
            model: Permission,
            attributes: ['id', 'name', 'resource', 'action', 'category'],
            through: { attributes: [] },
          },
        ],
      });

      if (!role) {
        throw { status: 404, message: 'Role not found' };
      }

      return {
        success: true,
        data: role,
      };
    } catch (error) {
      throw error;
    }
  }

  // Update role
  static async updateRole(roleId, updateData, req) {
    try {
      const role = await Role.findOne({
        where: excludeDeleted({ id: roleId }),
      });

      if (!role) {
        throw { status: 404, message: 'Role not found' };
      }

      if (role.isSystemRole) {
        throw { status: 403, message: 'Cannot modify system roles' };
      }

      const changes = {};
      const allowedFields = ['name', 'description', 'level', 'parentRoleId'];

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          changes[field] = {
            old: role[field],
            new: updateData[field],
          };
          role[field] = updateData[field];
        }
      }

      await role.save();
      await logAudit(req.user?.userId, 'UPDATE', 'role', roleId, changes, req);

      return {
        success: true,
        message: 'Role updated successfully',
        data: role,
      };
    } catch (error) {
      throw error;
    }
  }

  // Delete role
  static async deleteRole(roleId, req) {
    try {
      const role = await Role.findOne({
        where: excludeDeleted({ id: roleId }),
      });

      if (!role) {
        throw { status: 404, message: 'Role not found' };
      }

      if (role.isSystemRole) {
        throw { status: 403, message: 'Cannot delete system roles' };
      }

      // Soft delete role: marks deletedAt timestamp but keeps record
      await role.destroy(/* force: false is default */);
      // Also soft delete role permissions
      await RolePermission.destroy({ where: { roleId }, force: false });
      
      await logAudit(req.user?.userId, 'DELETE', 'role', roleId, {}, req);

      return {
        success: true,
        message: 'Role deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  // Assign permissions to role
  static async assignPermissions(roleId, permissionIds, req) {
    try {
      const role = await Role.findOne({
        where: excludeDeleted({ id: roleId }),
      });

      if (!role) {
        throw { status: 404, message: 'Role not found' };
      }

      // Remove existing permissions (soft delete)
      await RolePermission.destroy({ where: { roleId }, force: false });

      // Add new permissions
      await Promise.all(
        permissionIds.map(permissionId =>
          RolePermission.create({ roleId, permissionId })
        )
      );

      await logAudit(req.user?.userId, 'ASSIGN_PERMISSIONS', 'role', roleId, 
        { permissions: permissionIds }, req);

      return {
        success: true,
        message: 'Permissions assigned successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}

// Set up associations
const setupRoleAssociations = () => {
  Role.belongsToMany(Permission, { 
    through: RolePermission,
    foreignKey: 'roleId',
    otherKey: 'permissionId'
  });
  Permission.belongsToMany(Role, { 
    through: RolePermission,
    foreignKey: 'permissionId',
    otherKey: 'roleId'
  });
};

module.exports = { RoleService, setupRoleAssociations };
