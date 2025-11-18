const express = require('express');
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login-link
router.post('/login-link', AuthController.generateLoginLink);

// POST /api/auth/verify-link
router.post('/verify-link', AuthController.verifyLoginLink);

// POST /api/auth/login
router.post('/login', AuthController.login);

// POST /api/auth/logout
router.post('/logout', authMiddleware, AuthController.logout);

// POST /api/auth/password/reset
router.post('/password/reset', AuthController.resetPasswordRequest);

// POST /api/auth/password/update
router.post('/password/update', authMiddleware, AuthController.updatePassword);

// POST /api/auth/password/set
router.post('/password/set', authMiddleware, AuthController.setPassword);

module.exports = router;
