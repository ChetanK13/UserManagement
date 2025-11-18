'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Roles', [
      {
        id: '10000000-0000-0000-0000-000000000001',
        name: 'Super Administrator',
        description: 'Full system access',
        level: 0,
        isSystemRole: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '10000000-0000-0000-0000-000000000002',
        name: 'Administrator',
        description: 'Administrative access',
        level: 1,
        isSystemRole: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '10000000-0000-0000-0000-000000000003',
        name: 'Manager',
        description: 'Manager role with limited administrative rights',
        level: 2,
        isSystemRole: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '10000000-0000-0000-0000-000000000004',
        name: 'User',
        description: 'Standard user role',
        level: 3,
        isSystemRole: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Roles', { isSystemRole: true });
  },
};
