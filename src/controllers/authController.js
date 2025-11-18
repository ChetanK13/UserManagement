const AuthService = require('../services/authService');

class AuthController {
  static async generateLoginLink(req, res, next) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      const result = await AuthService.generateLoginLink(email, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async verifyLoginLink(req, res, next) {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Token is required',
        });
      }

      const result = await AuthService.verifyLoginLink(token, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required',
        });
      }

      const result = await AuthService.login(email, password, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res, next) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
      }

      const result = await AuthService.logout(userId, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async resetPasswordRequest(req, res, next) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      const result = await AuthService.resetPasswordRequest(email, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async updatePassword(req, res, next) {
    try {
      const userId = req.user?.userId;
      const { oldPassword, newPassword } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
        });
      }

      if (!oldPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Old and new passwords are required',
        });
      }

      const result = await AuthService.updatePassword(userId, oldPassword, newPassword, req);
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

      const result = await AuthService.setPassword(userId, password, req);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
