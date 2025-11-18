const express = require('express');
const PermissionController = require('../controllers/permissionController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/permissions
router.get('/', authMiddleware, PermissionController.getPermissions);

// GET /api/permissions/category/:category
router.get('/category/:category', authMiddleware, PermissionController.getPermissionsByCategory);

// POST /api/permissions/seed
router.post('/seed', authMiddleware, PermissionController.seedPermissions);

module.exports = router;
