'use strict';
const { hashPassword } = require('../utils/password');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await hashPassword('Admin@123456');
    const adminId = '00000000-0000-0000-0000-000000000001';

    await queryInterface.bulkInsert('Users', [
      {
        id: adminId,
        email: 'admin@system.local',
        firstName: 'System',
        lastName: 'Administrator',
        password: hashedPassword,
        status: 'active',
        departmentId: null,
        lastLoginAt: null,
        passwordChangedAt: new Date(),
        mfaEnabled: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Users', { email: 'admin@system.local' });
  },
};
