const { RoleService } = require('../services/roleService');

class RoleController {
  static async createRole(req, res, next) {
    try {
      const result = await RoleService.createRole(req.body, req);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getRoles(req, res, next) {
    try {
      const { search, page, limit } = req.query;
      const filters = { search, page: parseInt(page) || 1, limit: parseInt(limit) || 10 };

      const result = await RoleService.getRoles(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getRoleById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await RoleService.getRoleById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async updateRole(req, res, next) {
    try {
      const { id } = req.params;

      const result = await RoleService.updateRole(id, req.body, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async deleteRole(req, res, next) {
    try {
      const { id } = req.params;

      const result = await RoleService.deleteRole(id, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async assignPermissions(req, res, next) {
    try {
      const { id } = req.params;
      const { permissions } = req.body;

      if (!permissions || !Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'Permissions array is required',
        });
      }

      const result = await RoleService.assignPermissions(id, permissions, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = RoleController;
