'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const adminId = '00000000-0000-0000-0000-000000000001';
    const superAdminRoleId = '10000000-0000-0000-0000-000000000001';

    // Assign super admin role to admin user
    await queryInterface.bulkInsert('UserRoles', [
      {
        id: '30000000-0000-0000-0000-000000000001',
        userId: adminId,
        roleId: superAdminRoleId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('UserRoles', {});
  },
};
