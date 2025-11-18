'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const permissions = [
      // User Management
      { id: '20000000-0000-0000-0000-000000000001', name: 'Create User', resource: 'user', action: 'create', category: 'user_management', description: 'Create new user', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000002', name: 'View User', resource: 'user', action: 'view', category: 'user_management', description: 'View user details', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000003', name: 'Edit User', resource: 'user', action: 'edit', category: 'user_management', description: 'Edit user information', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000004', name: 'Delete User', resource: 'user', action: 'delete', category: 'user_management', description: 'Delete user', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000005', name: 'Bulk Import Users', resource: 'user', action: 'bulk_import', category: 'user_management', description: 'Import users in bulk', createdAt: new Date(), updatedAt: new Date() },

      // Role Management
      { id: '20000000-0000-0000-0000-000000000006', name: 'Create Role', resource: 'role', action: 'create', category: 'role_management', description: 'Create new role', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000007', name: 'View Role', resource: 'role', action: 'view', category: 'role_management', description: 'View role details', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000008', name: 'Edit Role', resource: 'role', action: 'edit', category: 'role_management', description: 'Edit role', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000009', name: 'Delete Role', resource: 'role', action: 'delete', category: 'role_management', description: 'Delete role', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000010', name: 'Assign Permissions', resource: 'role', action: 'assign_permissions', category: 'role_management', description: 'Assign permissions to role', createdAt: new Date(), updatedAt: new Date() },

      // Department Management
      { id: '20000000-0000-0000-0000-000000000011', name: 'Create Department', resource: 'department', action: 'create', category: 'department_management', description: 'Create new department', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000012', name: 'View Department', resource: 'department', action: 'view', category: 'department_management', description: 'View department details', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000013', name: 'Edit Department', resource: 'department', action: 'edit', category: 'department_management', description: 'Edit department', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000014', name: 'Delete Department', resource: 'department', action: 'delete', category: 'department_management', description: 'Delete department', createdAt: new Date(), updatedAt: new Date() },

      // System Settings
      { id: '20000000-0000-0000-0000-000000000015', name: 'View Audit Logs', resource: 'audit', action: 'view', category: 'system_settings', description: 'View audit logs', createdAt: new Date(), updatedAt: new Date() },
      { id: '20000000-0000-0000-0000-000000000016', name: 'Export Logs', resource: 'audit', action: 'export', category: 'system_settings', description: 'Export audit logs', createdAt: new Date(), updatedAt: new Date() },
    ];

    await queryInterface.bulkInsert('Permissions', permissions);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', {});
  },
};
