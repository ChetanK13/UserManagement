const { UserService } = require('../services/userService');

class UserController {
  static async createUser(req, res, next) {
    try {
      const result = await UserService.createUser(req.body, req);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getUsers(req, res, next) {
    try {
      const { status, departmentId, search, page, limit } = req.query;
      const filters = { status, departmentId, search, page: parseInt(page) || 1, limit: parseInt(limit) || 10 };

      const result = await UserService.getUsers(filters, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getUserById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await UserService.getUserById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req, res, next) {
    try {
      const { id } = req.params;

      const result = await UserService.updateUser(id, req.body, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      const result = await UserService.deleteUser(id, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async setPassword(req, res, next) {
    try {
      const { userId, password } = req.body;

      if (!userId || !password) {
        return res.status(400).json({
          success: false,
          message: 'User ID and password are required',
        });
      }

      const result = await UserService.setPassword(userId, password, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
