const Organization = require('../models/Organization');
const User = require('../models/User');
const Role = require('../models/Role');
const { logAudit } = require('../utils/audit');
const { excludeDeleted } = require('../utils/softDeleteHelper');
const { v4: uuidv4 } = require('uuid');

class OrganizationService {
  // Create organization (superadmin only)
  static async createOrganization(orgData, req) {
    try {
      const { name, slug, description, email, phone, website, address, logo } = orgData;

      // Check if org name or slug exists
      const existing = await Organization.findOne({
        where: excludeDeleted({ name }),
      });
      if (existing) {
        throw { status: 400, message: 'Organization name already exists' };
      }

      const existingSlug = await Organization.findOne({
        where: excludeDeleted({ slug: slug || name.toLowerCase().replace(/\s+/g, '-') }),
      });
      if (existingSlug) {
        throw { status: 400, message: 'Organization slug already exists' };
      }

      const organization = await Organization.create({
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        description,
        email,
        phone,
        website,
        address,
        logo,
        status: 'active',
      });

      await logAudit(req.user?.userId, 'CREATE', 'organization', organization.id, { organization }, req);

      return {
        success: true,
        message: 'Organization created successfully',
        data: organization,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get all organizations (superadmin only)
  static async getOrganizations(filters = {}) {
    try {
      const { status, search, page = 1, limit = 10 } = filters;
      const where = excludeDeleted();

      if (status) where.status = status;
      if (search) {
        where[require('sequelize').Op.or] = [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await Organization.findAndCountAll({
        where,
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

  // Get organization by id
  static async getOrganizationById(orgId) {
    try {
      const organization = await Organization.findOne({
        where: excludeDeleted({ id: orgId }),
      });

      if (!organization) {
        throw { status: 404, message: 'Organization not found' };
      }

      return {
        success: true,
        data: organization,
      };
    } catch (error) {
      throw error;
    }
  }

  // Update organization (superadmin only)
  static async updateOrganization(orgId, updateData, req) {
    try {
      const organization = await Organization.findOne({
        where: excludeDeleted({ id: orgId }),
      });

      if (!organization) {
        throw { status: 404, message: 'Organization not found' };
      }

      const changes = {};
      const allowedFields = ['name', 'description', 'email', 'phone', 'website', 'address', 'logo', 'status', 'settings'];

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          changes[field] = {
            old: organization[field],
            new: updateData[field],
          };
          organization[field] = updateData[field];
        }
      }

      await organization.save();
      await logAudit(req.user?.userId, 'UPDATE', 'organization', orgId, changes, req);

      return {
        success: true,
        message: 'Organization updated successfully',
        data: organization,
      };
    } catch (error) {
      throw error;
    }
  }

  // Delete organization (superadmin only)
  static async deleteOrganization(orgId, req) {
    try {
      const organization = await Organization.findOne({
        where: excludeDeleted({ id: orgId }),
      });

      if (!organization) {
        throw { status: 404, message: 'Organization not found' };
      }

      // Check if organization has users
      const userCount = await User.count({
        where: excludeDeleted({ organizationId: orgId }),
      });
      if (userCount > 0) {
        throw { status: 400, message: 'Cannot delete organization with assigned users' };
      }

      // Soft delete
      await organization.destroy();
      await logAudit(req.user?.userId, 'DELETE', 'organization', orgId, {}, req);

      return {
        success: true,
        message: 'Organization deleted successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  // Get organization admins
  static async getOrganizationAdmins(orgId) {
    try {
      const admins = await User.findAll({
        where: excludeDeleted({ organizationId: orgId }),
        include: [
          {
            model: Role,
            attributes: ['id', 'name'],
            where: excludeDeleted({ name: 'Organization Admin' }),
            through: { attributes: [] },
            required: false,
          },
        ],
        attributes: {
          exclude: ['password', 'passwordHistory', 'mfaSecret'],
        },
      });

      return {
        success: true,
        data: admins,
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = OrganizationService;
