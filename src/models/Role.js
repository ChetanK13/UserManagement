const { DataTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const sequelize = require('../config/database');

const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.UUID,
    defaultValue: uuidv4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  parentRoleId: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  isSystemRole: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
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
    { fields: ['level'] },
    { fields: ['organizationId'] },
    { fields: ['deletedAt'] },
  ],
});

module.exports = Role;
