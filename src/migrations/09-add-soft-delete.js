'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add deletedAt column to Role table
    const roleTable = await queryInterface.describeTable('Roles');
    if (!roleTable.deletedAt) {
      await queryInterface.addColumn('Roles', 'deletedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
      await queryInterface.addIndex('Roles', ['deletedAt']);
    }

    // Add deletedAt column to Department table
    const departmentTable = await queryInterface.describeTable('Departments');
    if (!departmentTable.deletedAt) {
      await queryInterface.addColumn('Departments', 'deletedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
      await queryInterface.addIndex('Departments', ['deletedAt']);
    }

    // Add deletedAt column to Permission table
    const permissionTable = await queryInterface.describeTable('Permissions');
    if (!permissionTable.deletedAt) {
      await queryInterface.addColumn('Permissions', 'deletedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
      await queryInterface.addIndex('Permissions', ['deletedAt']);
    }

    // Add deletedAt column to UserRole table
    const userRoleTable = await queryInterface.describeTable('UserRoles');
    if (!userRoleTable.deletedAt) {
      await queryInterface.addColumn('UserRoles', 'deletedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
      await queryInterface.addIndex('UserRoles', ['deletedAt']);
    }

    // Add deletedAt column to RolePermission table
    const rolePermissionTable = await queryInterface.describeTable('RolePermissions');
    if (!rolePermissionTable.deletedAt) {
      await queryInterface.addColumn('RolePermissions', 'deletedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
      await queryInterface.addIndex('RolePermissions', ['deletedAt']);
    }
  },

  down: async (queryInterface) => {
    // Remove deletedAt columns in reverse order
    const tables = ['RolePermissions', 'UserRoles', 'Permissions', 'Departments', 'Roles'];
    
    for (const table of tables) {
      try {
        const tableInfo = await queryInterface.describeTable(table);
        if (tableInfo.deletedAt) {
          await queryInterface.removeColumn(table, 'deletedAt');
        }
      } catch (err) {
        // Table may not exist, skip
      }
    }
  },
};
