// Helper to ensure deleted records are always excluded in queries
// With paranoid: true on models, Sequelize handles this automatically,
// but this ensures explicit exclusion in all queries for safety.

const { Op } = require('sequelize');

/**
 * Create a where clause that excludes soft-deleted records
 * @param {object} existingWhere - Existing where conditions
 * @returns {object} Where clause with deletedAt: null condition
 */
const excludeDeleted = (existingWhere = {}) => {
  return {
    ...existingWhere,
    deletedAt: null,
  };
};

/**
 * Merge multiple where conditions while excluding deleted records
 * @param {...object} conditions - Multiple where condition objects
 * @returns {object} Merged where clause excluding deleted records
 */
const mergeWhereExcludeDeleted = (...conditions) => {
  const merged = {};
  
  for (const condition of conditions) {
    if (condition && typeof condition === 'object') {
      Object.assign(merged, condition);
    }
  }
  
  // Ensure deletedAt is null
  merged.deletedAt = null;
  
  return merged;
};

module.exports = {
  excludeDeleted,
  mergeWhereExcludeDeleted,
};
