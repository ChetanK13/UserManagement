const express = require('express');
const { body, validationResult, param, query } = require('express-validator');

// ===========================
// User Validation Rules
// ===========================

const validateUserCreation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
  body('departmentId')
    .optional()
    .isUUID()
    .withMessage('Invalid department ID'),
  body('roles')
    .optional()
    .isArray()
    .withMessage('Roles must be an array'),
];

const validateUserUpdate = [
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('First name must be at least 2 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Last name must be at least 2 characters'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),
  body('departmentId')
    .optional()
    .isUUID()
    .withMessage('Invalid department ID'),
];

const validateUserSearch = [
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'suspended'])
    .withMessage('Invalid status'),
  query('departmentId')
    .optional()
    .isUUID()
    .withMessage('Invalid department ID'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

// ===========================
// Role Validation Rules
// ===========================

const validateRoleCreation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Role name is required')
    .isLength({ min: 3 })
    .withMessage('Role name must be at least 3 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('level')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Level must be a non-negative integer'),
  body('parentRoleId')
    .optional()
    .isUUID()
    .withMessage('Invalid parent role ID'),
  body('permissions')
    .optional()
    .isArray()
    .withMessage('Permissions must be an array'),
];

const validateRoleUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Role name must be at least 3 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('level')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Level must be a non-negative integer'),
];

// ===========================
// Department Validation Rules
// ===========================

const validateDepartmentCreation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required')
    .isLength({ min: 3 })
    .withMessage('Department name must be at least 3 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('parentDepartmentId')
    .optional()
    .isUUID()
    .withMessage('Invalid parent department ID'),
  body('departmentAdminId')
    .optional()
    .isUUID()
    .withMessage('Invalid admin ID'),
];

const validateDepartmentUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Department name must be at least 3 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('departmentAdminId')
    .optional()
    .isUUID()
    .withMessage('Invalid admin ID'),
];

// ===========================
// Authentication Validation Rules
// ===========================

const validateLoginRequest = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

const validatePasswordReset = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
];

const validatePasswordUpdate = [
  body('oldPassword')
    .notEmpty()
    .withMessage('Old password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

const validateLoginLinkRequest = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
];

const validateVerifyLoginLink = [
  body('token')
    .notEmpty()
    .withMessage('Token is required')
    .isHexadecimal()
    .isLength({ min: 64 })
    .withMessage('Invalid token format'),
];

// ===========================
// UUID Validation
// ===========================

const validateUUID = [
  param('id')
    .isUUID()
    .withMessage('Invalid ID format'),
];

// ===========================
// Error Handler Middleware
// ===========================

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

module.exports = {
  // User validation
  validateUserCreation,
  validateUserUpdate,
  validateUserSearch,
  
  // Role validation
  validateRoleCreation,
  validateRoleUpdate,
  
  // Department validation
  validateDepartmentCreation,
  validateDepartmentUpdate,
  
  // Auth validation
  validateLoginRequest,
  validatePasswordReset,
  validatePasswordUpdate,
  validateLoginLinkRequest,
  validateVerifyLoginLink,
  
  // General
  validateUUID,
  handleValidationErrors,
};
