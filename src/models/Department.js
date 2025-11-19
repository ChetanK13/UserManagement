const { DataTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const sequelize = require('../config/database');

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.UUID,
    defaultValue: uuidv4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  parentDepartmentId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  departmentAdminId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  deletedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ['name'] },
    { fields: ['parentDepartmentId'] },
    { fields: ['departmentAdminId'] },
    { fields: ['organizationId'] },
    { fields: ['deletedAt'] },
  ],
});

module.exports = Department;
