'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create Organizations table
    await queryInterface.createTable('Organizations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      slug: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
        lowercase: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
        lowercase: true,
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      website: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'suspended'),
        defaultValue: 'active',
      },
      logo: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      settings: {
        type: Sequelize.JSON,
        defaultValue: {
          theme: 'light',
          timezone: 'UTC',
          language: 'en',
        },
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Add indexes to Organizations table
    await queryInterface.addIndex('Organizations', ['slug']);
    await queryInterface.addIndex('Organizations', ['status']);
    await queryInterface.addIndex('Organizations', ['deletedAt']);

    // Add organizationId to Users table
    await queryInterface.addColumn('Users', 'organizationId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'Organizations',
        key: 'id',
      },
    });
    await queryInterface.addIndex('Users', ['organizationId']);

    // Add organizationId to Departments table
    await queryInterface.addColumn('Departments', 'organizationId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'Organizations',
        key: 'id',
      },
    });
    await queryInterface.addIndex('Departments', ['organizationId']);

    // Add organizationId to Roles table
    await queryInterface.addColumn('Roles', 'organizationId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'Organizations',
        key: 'id',
      },
    });
    await queryInterface.addIndex('Roles', ['organizationId']);

    // Add organizationId to Permissions table
    await queryInterface.addColumn('Permissions', 'organizationId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'Organizations',
        key: 'id',
      },
    });
    await queryInterface.addIndex('Permissions', ['organizationId']);
  },

  down: async (queryInterface) => {
    // Remove organizationId columns
    await queryInterface.removeColumn('Permissions', 'organizationId');
    await queryInterface.removeColumn('Roles', 'organizationId');
    await queryInterface.removeColumn('Departments', 'organizationId');
    await queryInterface.removeColumn('Users', 'organizationId');

    // Drop Organizations table
    await queryInterface.dropTable('Organizations');
  },
};
