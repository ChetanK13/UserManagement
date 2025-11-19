require('dotenv').config();
const express = require('express');
const sequelize = require('./src/config/database');
const requestLogger = require('./src/middleware/requestLogger');
const errorHandler = require('./src/middleware/errorHandler');
const path = require('path');

// Import models
const User = require('./src/models/User');
const Role = require('./src/models/Role');
const Permission = require('./src/models/Permission');
const Department = require('./src/models/Department');
const LoginLink = require('./src/models/LoginLink');
const AuditLog = require('./src/models/AuditLog');
const UserRole = require('./src/models/UserRole');
const RolePermission = require('./src/models/RolePermission');
const Organization = require('./src/models/Organization');

// Import services
const { setupAssociations } = require('./src/services/userService');
const { setupRoleAssociations } = require('./src/services/roleService');
const { setupDepartmentAssociations } = require('./src/services/departmentService');
const { setupAuditAssociations } = require('./src/services/auditService');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Setup Model Associations
setupAssociations();
setupRoleAssociations();
setupDepartmentAssociations();
setupAuditAssociations();

// When running under test we shouldn't start listeners or auto-sync the DB.
// This avoids EADDRINUSE and hanging DB connections during unit tests.
if (process.env.NODE_ENV !== 'test') {
  // Test Database Connection
  sequelize.authenticate()
    .then(() => {
      console.log('✓ Database connection successful');
    })
    .catch((err) => {
      console.error('✗ Database connection failed:', err.message);
      process.exit(1);
    });

  // Sync Database
  sequelize.sync({ alter: process.env.NODE_ENV === 'development' })
    .then(() => {
      console.log('✓ Database synchronized');
    })
    .catch((err) => {
      console.error('✗ Database sync failed:', err.message);
    });
}

// Routes
app.use('/api/organizations', require('./src/routes/organization.routes'));
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/users', require('./src/routes/user.routes'));
app.use('/api/roles', require('./src/routes/role.routes'));
app.use('/api/permissions', require('./src/routes/permission.routes'));
app.use('/api/departments', require('./src/routes/department.routes'));
app.use('/api/audit', require('./src/routes/audit.routes'));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error Handler
app.use(errorHandler);

// Start Server only when not in test mode (supertest will use `app` directly)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   Auth & User Management Service       ║
║   Server running on port ${PORT}          ║
╚════════════════════════════════════════╝
  `);
  });
}

module.exports = { app, sequelize };
