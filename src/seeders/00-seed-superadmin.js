'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    // Create default organization
    const organizationId = uuidv4();
    await queryInterface.bulkInsert('Organizations', [
      {
        id: organizationId,
        name: 'Default Organization',
        slug: 'default-organization',
        description: 'Default system organization',
        email: 'admin@default-org.com',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Create SUPERADMIN role
    const superadminRoleId = uuidv4();
    await queryInterface.bulkInsert('Roles', [
      {
        id: superadminRoleId,
        name: 'SUPERADMIN',
        description: 'Super administrator with full system access',
        level: 100,
        isSystemRole: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'Organization Admin',
        description: 'Organization administrator',
        level: 50,
        isSystemRole: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'Manager',
        description: 'Department manager',
        level: 25,
        isSystemRole: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        name: 'User',
        description: 'Regular user',
        level: 0,
        isSystemRole: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Create superadmin user
    const superadminUserId = uuidv4();
    await queryInterface.bulkInsert('Users', [
      {
        id: superadminUserId,
        email: 'superadmin@system.com',
        firstName: 'Super',
        lastName: 'Admin',
        password: '$2b$10$NXTTg2L7LVVt0ZvV8l/p7eH1Fq3XsLqNvF5GhKy3L5K0M6Eqy8F9C', // password: admin123 (bcrypt)
        status: 'active',
        organizationId: organizationId,
        loginAttempts: 0,
        mfaEnabled: false,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Assign SUPERADMIN role to superadmin user
    await queryInterface.bulkInsert('UserRoles', [
      {
        id: uuidv4(),
        userId: superadminUserId,
        roleId: superadminRoleId,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  down: async (queryInterface) => {
    // Remove user roles
    await queryInterface.bulkDelete('UserRoles', {
      where: { userId: (await queryInterface.sequelize.query('SELECT id FROM Users WHERE email = "superadmin@system.com" LIMIT 1;'))[0][0]?.id },
    }, {});

    // Remove superadmin user
    await queryInterface.bulkDelete('Users', { email: 'superadmin@system.com' }, {});

    // Remove roles
    await queryInterface.bulkDelete('Roles', { isSystemRole: true }, {});

    // Remove organization
    await queryInterface.bulkDelete('Organizations', { slug: 'default-organization' }, {});
  },
};
