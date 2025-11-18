const express = require('express');
const RoleController = require('../controllers/roleController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/roles
router.post('/', authMiddleware, RoleController.createRole);

// GET /api/roles
router.get('/', authMiddleware, RoleController.getRoles);

// GET /api/roles/:id
router.get('/:id', authMiddleware, RoleController.getRoleById);

// PUT /api/roles/:id
router.put('/:id', authMiddleware, RoleController.updateRole);

// DELETE /api/roles/:id
router.delete('/:id', authMiddleware, RoleController.deleteRole);

// POST /api/roles/:id/permissions
router.post('/:id/permissions', authMiddleware, RoleController.assignPermissions);

module.exports = router;
