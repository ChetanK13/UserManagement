const { DepartmentService } = require('../services/departmentService');

class DepartmentController {
  static async createDepartment(req, res, next) {
    try {
      const result = await DepartmentService.createDepartment(req.body, req);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getDepartments(req, res, next) {
    try {
      const { parentDepartmentId, search, page, limit } = req.query;
      const filters = { parentDepartmentId, search, page: parseInt(page) || 1, limit: parseInt(limit) || 10 };

      const result = await DepartmentService.getDepartments(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getDepartmentById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await DepartmentService.getDepartmentById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async updateDepartment(req, res, next) {
    try {
      const { id } = req.params;

      const result = await DepartmentService.updateDepartment(id, req.body, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async deleteDepartment(req, res, next) {
    try {
      const { id } = req.params;

      const result = await DepartmentService.deleteDepartment(id, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DepartmentController;
