const Department = require('../models/Department');
const User = require('../models/User');
const { logAudit } = require('../utils/audit');
const { excludeDeleted } = require('../utils/softDeleteHelper');

class DepartmentService {
  // Create department
  static async createDepartment(deptData, req) {
    try {
      const { name, description, parentDepartmentId, departmentAdminId } = deptData;

      // Check if name exists at same level
      const existing = await Department.findOne({
        where: excludeDeleted({ name, parentDepartmentId }),
      });

      if (existing) {
        throw { status: 400, message: 'Department already exists at this level' };
      }

      // Validate hierarchy depth
      let level = 0;
      if (parentDepartmentId) {
        const parent = await Department.findOne({
          where: excludeDeleted({ id: parentDepartmentId }),
        });
        if (!parent) {
          throw { status: 404, message: 'Parent department not found' };
        }
        level = parent.level + 1;

        if (level > 5) {
          throw { status: 400, message: 'Maximum department hierarchy depth (5) exceeded' };
        }
      }

      const department = await Department.create({
        name,
        description,
        parentDepartmentId,
        departmentAdminId,
        level,
      });

      await logAudit(req.user?.userId, 'CREATE', 'department', department.id, 
        { department }, req);

      return {
        success: true,
        message: 'Department created successfully',
        data: department,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all departments
  static async getDepartments(filters = {}) {
    try {
      const { parentDepartmentId, organizationId, search, page = 1, limit = 10 } = filters;
      const where = excludeDeleted();

      if (organizationId) {
        where.organizationId = organizationId;
      }

      if (parentDepartmentId) {
        where.parentDepartmentId = parentDepartmentId;
      }

      if (search) {
        where[require('sequelize').Op.or] = [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await Department.findAndCountAll({
        where,
        include: [
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
            as: 'admin',
            foreignKey: 'departmentAdminId',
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

  // Get department by id
  static async getDepartmentById(departmentId) {
    try {
      const department = await Department.findOne({
        where: excludeDeleted({ id: departmentId }),
        include: [
          {
            model: Department,
            as: 'ParentDepartment',
            attributes: ['id', 'name'],
          },
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
      });

      if (!department) {
        throw { status: 404, message: 'Department not found' };
      }

      return {
        success: true,
        data: department,
      };
    } catch (error) {
      throw error;
    }
  }

  // Update department
  static async updateDepartment(departmentId, updateData, req) {
    try {
      const department = await Department.findOne({
        where: excludeDeleted({ id: departmentId }),
      });

      if (!department) {
        throw { status: 404, message: 'Department not found' };
      }

      const changes = {};
      const allowedFields = ['name', 'description', 'departmentAdminId'];

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          changes[field] = {
            old: department[field],
            new: updateData[field],
          };
          department[field] = updateData[field];
        }
      }

      await department.save();
      await logAudit(req.user?.userId, 'UPDATE', 'department', departmentId, changes, req);

      return {
        success: true,
        message: 'Department updated successfully',
        data: department,
      };
    } catch (error) {
      throw error;
    }
  }

  // Delete department
  static async deleteDepartment(departmentId, req) {
    try {
      const department = await Department.findOne({
        where: excludeDeleted({ id: departmentId }),
      });

      if (!department) {
        throw { status: 404, message: 'Department not found' };
      }

      // Check if department has users
      const userCount = await User.count({ where: excludeDeleted({ departmentId }) });
      if (userCount > 0) {
        throw { status: 400, message: 'Cannot delete department with assigned users' };
      }

      // Check if department has child departments
      const childCount = await Department.count({
        where: excludeDeleted({ parentDepartmentId: departmentId }),
      });
      if (childCount > 0) {
        throw { status: 400, message: 'Cannot delete department with child departments' };
      }

      // Soft delete: marks deletedAt timestamp but keeps record
      await department.destroy(/* force: false is default */);
      
      await logAudit(req.user?.userId, 'DELETE', 'department', departmentId, {}, req);

      return {
        success: true,
        message: 'Department deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}

// Set up associations
const setupDepartmentAssociations = () => {
  Department.belongsTo(Department, { 
    as: 'ParentDepartment', 
    foreignKey: 'parentDepartmentId' 
  });
  Department.hasMany(Department, { 
    as: 'ChildDepartments', 
    foreignKey: 'parentDepartmentId' 
  });
  Department.belongsTo(User, { 
    as: 'admin', 
    foreignKey: 'departmentAdminId' 
  });
};

module.exports = { DepartmentService, setupDepartmentAssociations };
