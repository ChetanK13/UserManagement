const User = require('../models/User');
const LoginLink = require('../models/LoginLink');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const { generateLoginLinkToken } = require('../utils/token');
const { hashPassword, comparePassword, validatePassword } = require('../utils/password');
const { logAudit } = require('../utils/audit');
const redis = require('../utils/redis');
const { excludeDeleted } = require('../utils/softDeleteHelper');

class AuthService {
  // Generate login link
  static async generateLoginLink(email, req) {
    try {
      const user = await User.findOne({ where: excludeDeleted({ email }) });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      // Invalidate previous login links in DB (keep history)
      await LoginLink.update(
        { usedAt: new Date() },
        { where: { userId: user.id, usedAt: null } }
      );

      // Create new login link token and persist to Redis (fast lookup) and DB (audit/history)
      const token = generateLoginLinkToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Store token in Redis with TTL
      console.log('redis>>>>>>',redis );
      
      const ttlSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
      await redis.set(`loginlink:${token}`, { userId: user.id, ipAddress: req?.ip }, ttlSeconds);

      // Also record in DB for audit/history
      const loginLink = await LoginLink.create({
        token,
        userId: user.id,
        expiresAt,
        ipAddress: req?.ip,
      });

      await logAudit(null, 'GENERATE_LOGIN_LINK', 'auth', user.id, {}, req);

      return {
        success: true,
        message: 'Login link generated successfully',
        data: {
          token: loginLink.token,
          expiresAt: loginLink.expiresAt,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  // Verify and use login link
  static async verifyLoginLink(token, req) {
    try {
      // Prefer Redis lookup for active tokens
      const redisKey = `loginlink:${token}`;
      const payload = await redis.get(redisKey);

      let loginLink = null;
      let user = null;

      if (payload) {
        // Found active token in Redis
        user = await User.findOne({ where: excludeDeleted({ id: payload.userId }) });
        if (!user) throw { status: 404, message: 'User not found' };

        // Update DB record if present
        loginLink = await LoginLink.findOne({ where: { token } });
        if (loginLink) {
          loginLink.usedAt = new Date();
          await loginLink.save();
        }

        // Remove token from Redis so it can't be reused
        await redis.del(redisKey);
      } else {
        // Fallback to DB lookup for compatibility
        loginLink = await LoginLink.findOne({ where: { token } });
        if (!loginLink) {
          throw { status: 400, message: 'Invalid login link' };
        }

        if (loginLink.usedAt) {
          throw { status: 400, message: 'Login link already used' };
        }

        if (new Date() > loginLink.expiresAt) {
          throw { status: 400, message: 'Login link expired' };
        }

        user = await User.findByPk(loginLink.userId);
        if (!user) {
          throw { status: 404, message: 'User not found' };
        }

        // Mark link as used
        loginLink.usedAt = new Date();
        await loginLink.save();
      }

      await logAudit(user.id, 'VERIFY_LOGIN_LINK', 'auth', user.id, {}, req);

      return {
        success: true,
        message: 'Login link verified successfully',
        data: { userId: user.id },
      };
    } catch (error) {
      throw error;
    }
  }

  // Login user
  static async login(email, password, req) {
    try {
      const user = await User.findOne({
        where: excludeDeleted({ email }),
        include: ['Roles'],
      });

      if (!user) {
        await logAudit(null, 'LOGIN_FAILED', 'auth', null, 
          { reason: 'User not found' }, req);
        throw { status: 401, message: 'Invalid credentials' };
      }

      // Check if account is locked
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        throw { status: 403, message: 'Account temporarily locked. Try again later.' };
      }

      // Verify password
      const isPasswordValid = await comparePassword(password, user.password);

      if (!isPasswordValid) {
        user.loginAttempts += 1;

        // Lock account after 5 failed attempts
        if (user.loginAttempts >= 5) {
          user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        }

        await user.save();
        await logAudit(user.id, 'LOGIN_FAILED', 'auth', user.id, 
          { reason: 'Invalid password' }, req);
        throw { status: 401, message: 'Invalid credentials' };
      }

      if (user.status !== 'active') {
        await logAudit(user.id, 'LOGIN_FAILED', 'auth', user.id, 
          { reason: 'Account not active' }, req);
        throw { status: 403, message: 'Account is not active' };
      }

      // Reset login attempts
      user.loginAttempts = 0;
      user.lastLoginAt = new Date();
      user.lastLoginIp = req?.ip;
      user.lockedUntil = null;
      await user.save();

      // Generate tokens
      const roleIds = user.Roles?.map(r => r.id) || [];
      const accessToken = generateAccessToken(user.id, roleIds);
      const refreshToken = generateRefreshToken(user.id);

      await logAudit(user.id, 'LOGIN_SUCCESS', 'auth', user.id, {}, req);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      const ttlSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
      await redis.set(`loginlink:${accessToken}`, { userId: user.id, ipAddress: req?.ip }, ttlSeconds);

      return {
        success: true,
        message: 'Login successful',
        data: {
          accessToken,
          refreshToken,
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
          },
        },
      };
    } catch (error) {
      throw error;
    }
  }

  // Logout user
  static async logout(userId, req) {
    try {
      await logAudit(userId, 'LOGOUT', 'auth', userId, {}, req);

      return {
        success: true,
        message: 'Logout successful',
      };
    } catch (error) {
      throw error;
    }
  }

  // Reset password request
  static async resetPasswordRequest(email, req) {
    try {
      const user = await User.findOne({ where: excludeDeleted({ email }) });

      if (!user) {
        // Don't reveal if email exists
        return {
          success: true,
          message: 'If email exists, password reset link has been sent',
        };
      }

      // Generate and send login link for password reset
      const token = generateLoginLinkToken();
      const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

      // Store token in Redis and record DB entry
      const ttlSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
      await redis.set(`loginlink:${token}`, { userId: user.id, ipAddress: req?.ip }, ttlSeconds);

      await LoginLink.create({
        token,
        userId: user.id,
        expiresAt,
        ipAddress: req?.ip,
      });

      await logAudit(user.id, 'PASSWORD_RESET_REQUEST', 'auth', user.id, {}, req);

      return {
        success: true,
        message: 'If email exists, password reset link has been sent',
        data: { token }, // In production, send via email
      };
    } catch (error) {
      throw error;
    }
  }

  // Set password for new user
  static async setPassword(userId, password, req) {
    try {
      const User = require('../models/User');
      const user = await User.findOne({ where: excludeDeleted({ id: userId }) });

      if (!user) {
        throw { status: 404, message: 'User not found' };
      }

      // Validate password
      const validation = validatePassword(password);
      if (!validation.isValid) {
        throw { status: 400, message: 'Invalid password', errors: validation.errors };
      }

      // Hash and save password
      const hashedPassword = await hashPassword(password);
      user.password = hashedPassword;
      user.passwordChangedAt = new Date();
      user.status = 'active';

      await user.save();
      await logAudit(userId, 'SET_PASSWORD', 'auth', userId, {}, req);

      return {
        success: true,
        message: 'Password set successfully',
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AuthService;
