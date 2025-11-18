const PermissionService = require('../services/permissionService');

class PermissionController {
  static async getPermissions(req, res, next) {
    try {
      const { category, resource, search, page, limit } = req.query;
      const filters = { 
        category, 
        resource, 
        search, 
        page: parseInt(page) || 1, 
        limit: parseInt(limit) || 20 
      };

      const result = await PermissionService.getPermissions(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getPermissionsByCategory(req, res, next) {
    try {
      const { category } = req.params;

      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Category is required',
        });
      }

      const result = await PermissionService.getPermissionsByCategory(category);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async seedPermissions(req, res, next) {
    try {
      const result = await PermissionService.seedDefaultPermissions();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PermissionController;
