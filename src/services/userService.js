const User = require('../models/User');
const UserRole = require('../models/UserRole');
const Role = require('../models/Role');
const Department = require('../models/Department');
const { hashPassword, comparePassword, validatePassword } = require('../utils/password');
const { logAudit } = require('../utils/audit');
const { excludeDeleted } = require('../utils/softDeleteHelper');
const { v4: uuidv4 } = require('uuid');

class UserService {
  // Create a new user
  static async createUser(userData, req) {
    try {
      const { email, firstName, lastName, departmentId, roles } = userData;

      // Validate email (exclude deleted users)
      const existingUser = await User.findOne({ where: excludeDeleted({ email }) });
      if (existingUser) {
        throw { status: 400, message: 'Email already registered' };
      }

      // Create user
      const user = await User.create({
        email,
        firstName,
        lastName,
        departmentId,
        status: 'inactive', // User starts as inactive until password is set
      });

      // Assign roles if provided
      if (roles && roles.length > 0) {
        await Promise.all(
          roles.map(roleId =>
            UserRole.create({ userId: user.id, roleId })
          )
        );
      }

      await logAudit(req.user?.userId, 'CREATE', 'user', user.id, { user }, req);

      return {
        success: true,
        message: 'User created successfully',
        data: user,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all users with filters
  static async getUsers(filters = {}, req) {
    try {
      const {
        status,
        departmentId,
        organizationId,
        search,
        page = 1,
        limit = 10,
      } = filters;

      const where = excludeDeleted();
      if (status) where.status = status;
      if (departmentId) where.departmentId = departmentId;
      // Organization admins can only see users in their organization
      if (organizationId) where.organizationId = organizationId;
      if (search) {
        where[require('sequelize').Op.or] = [
          { email: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { firstName: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { lastName: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await User.findAndCountAll({
        where,
        include: [
          {
            model: Role,
            attributes: ['id', 'name', 'description'],
            through: { attributes: [] },
          },
          {
            model: Department,
            attributes: ['id', 'name'],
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

  // Get single user
  static async getUserById(userId) {
    try {
      const user = await User.findOne({
        where: excludeDeleted({ id: userId }),
        include: [
          {
            model: Role,
            attributes: ['id', 'name', 'description'],
            through: { attributes: [] },
          },
          {
            model: Department,
            attributes: ['id', 'name'],
          },
        ],
        attributes: {
          exclude: ['password', 'passwordHistory', 'mfaSecret'],
        },
      });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      throw error;
    }
  }

  // Update user
  static async updateUser(userId, updateData, req) {
    try {
      const user = await User.findOne({ where: excludeDeleted({ id: userId }) });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      const changes = {};
      const allowedFields = ['firstName', 'lastName', 'email', 'departmentId', 'status'];

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          changes[field] = {
            old: user[field],
            new: updateData[field],
          };
          user[field] = updateData[field];
        }
      }

      await user.save();

      // Update roles if provided
      if (updateData.roles && updateData.roles.length > 0) {
        // Soft delete existing roles by marking them deleted
        await UserRole.destroy({ where: { userId }, force: false });
        await Promise.all(
          updateData.roles.map(roleId =>
            UserRole.create({ userId, roleId })
          )
        );
      }

      await logAudit(req.user?.userId, 'UPDATE', 'user', userId, changes, req);

      return {
        success: true,
        message: 'User updated successfully',
        data: user,
      };
    } catch (error) {
      throw error;
    }
  }

  // Soft delete user
  static async deleteUser(userId, req) {
    try {
      const user = await User.findOne({ where: excludeDeleted({ id: userId }) });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      // Soft delete: marks deletedAt timestamp but keeps record
      await user.destroy(/* force: false is default */);
      // Also soft delete user roles
      await UserRole.destroy({ where: { userId }, force: false });
      
      await logAudit(req.user?.userId, 'DELETE', 'user', userId, {}, req);

      return {
        success: true,
        message: 'User deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  // Set password for user
  static async setPassword(userId, password, req) {
    try {
      const user = await User.findOne({ where: excludeDeleted({ id: userId }) });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      const validation = validatePassword(password);
      if (!validation.isValid) {
        throw { status: 400, message: 'Invalid password', errors: validation.errors };
      }

      const hashedPassword = await hashPassword(password);
      user.password = hashedPassword;
      user.passwordChangedAt = new Date();
      user.status = 'active';

      await user.save();
      await logAudit(req.user?.userId, 'SET_PASSWORD', 'user', userId, {}, req);

      return {
        success: true,
        message: 'Password set successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}

// Set up associations (call after all models are defined)
const setupAssociations = () => {
  User.belongsToMany(Role, { 
    through: UserRole,
    foreignKey: 'userId',
    otherKey: 'roleId'
  });
  Role.belongsToMany(User, { 
    through: UserRole,
    foreignKey: 'roleId',
    otherKey: 'userId'
  });
  User.belongsTo(Department, { foreignKey: 'departmentId' });
  Department.hasMany(User, { foreignKey: 'departmentId' });
};

module.exports = { UserService, setupAssociations };
