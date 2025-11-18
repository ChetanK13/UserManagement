const express = require('express');
const DepartmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /api/departments
router.post('/', authMiddleware, DepartmentController.createDepartment);

// GET /api/departments
router.get('/', authMiddleware, DepartmentController.getDepartments);

// GET /api/departments/:id
router.get('/:id', authMiddleware, DepartmentController.getDepartmentById);

// PUT /api/departments/:id
router.put('/:id', authMiddleware, DepartmentController.updateDepartment);

// DELETE /api/departments/:id
router.delete('/:id', authMiddleware, DepartmentController.deleteDepartment);

module.exports = router;
