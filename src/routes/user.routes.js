const express = require('express');
const UserController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/users
router.post('/', authMiddleware, UserController.createUser);

// GET /api/users
router.get('/', authMiddleware, UserController.getUsers);

// GET /api/users/:id
router.get('/:id', authMiddleware, UserController.getUserById);

// PUT /api/users/:id
router.put('/:id', authMiddleware, UserController.updateUser);

// DELETE /api/users/:id
router.delete('/:id', authMiddleware, UserController.deleteUser);

// POST /api/users/:id/set-password
router.post('/:id/set-password', authMiddleware, UserController.setPassword);

module.exports = router;
