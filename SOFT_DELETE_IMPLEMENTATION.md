# Soft Delete Implementation

## Overview
The application now implements **soft delete** instead of hard delete. When records are deleted, they are marked with a `deletedAt` timestamp instead of being permanently removed from the database. This allows for:
- Data recovery and audit trails
- Historical tracking and compliance
- Referential integrity without orphaned records

## Changes Made

### 1. Models Updated with Soft Delete Support

All primary entities now have soft delete enabled (`paranoid: true`):

- **User.js** - Already had soft delete configured
- **Role.js** - Added `deletedAt` field and `paranoid: true`
- **Department.js** - Added `deletedAt` field and `paranoid: true`
- **Permission.js** - Added `deletedAt` field and `paranoid: true`
- **UserRole.js** - Added `deletedAt` field and `paranoid: true` (through table)
- **RolePermission.js** - Added `deletedAt` field and `paranoid: true` (through table)

Each model now includes:
```javascript
deletedAt: {
  type: DataTypes.DATE,
  allowNull: true,
},
```

And the model configuration includes:
```javascript
{
  timestamps: true,
  paranoid: true,  // Enable soft delete
  indexes: [
    // ... other indexes
    { fields: ['deletedAt'] }, // Index for queries on deleted records
  ],
}
```

### 2. Services Updated

#### UserService
- `deleteUser()` - Now performs soft delete of user and associated roles
  - `user.destroy()` marks user with `deletedAt` timestamp
  - `UserRole.destroy({ where: { userId }, force: false })` soft deletes user roles

#### RoleService
- `deleteRole()` - Now performs soft delete of role and associated permissions
  - `role.destroy()` marks role with `deletedAt` timestamp
  - `RolePermission.destroy({ where: { roleId }, force: false })` soft deletes role permissions
- `assignPermissions()` - Soft deletes old permissions before assigning new ones

#### DepartmentService
- `deleteDepartment()` - Now performs soft delete of department
  - `department.destroy()` marks department with `deletedAt` timestamp

### 3. Database Migration

New migration file: `src/migrations/09-add-soft-delete.js`

This migration:
- Adds `deletedAt` column to all tables (Roles, Departments, Permissions, UserRoles, RolePermissions)
- Creates indexes on `deletedAt` for efficient queries
- Can be rolled back if needed

## How Soft Delete Works

### Deletion
```javascript
// Hard delete (old way) - REMOVED
await user.destroy({ force: true });

// Soft delete (new way) - USED NOW
await user.destroy(); // force: false is default when paranoid: true
// Sets deletedAt = NOW(), keeps the record in database
```

### Querying
With `paranoid: true`, Sequelize automatically excludes deleted records by default:
```javascript
// Automatically excludes records where deletedAt IS NOT NULL
const users = await User.findAll();

// To include deleted records:
const allUsers = await User.findAll({ paranoid: false });

// To find only deleted records:
const deletedUsers = await User.findAll({ 
  where: sequelize.where(sequelize.col('deletedAt'), Op.not, null),
  paranoid: false 
});
```

### Through Table Operations
For junction tables (UserRole, RolePermission):
```javascript
// Soft delete existing records
await UserRole.destroy({ where: { userId }, force: false });

// Hard delete only with explicit force flag (not recommended)
// await UserRole.destroy({ where: { userId }, force: true });
```

## Benefits

✅ **Data Preservation** - All historical data remains accessible  
✅ **Audit Trail** - `deletedAt` timestamp provides when deletion occurred  
✅ **Recovery** - Deleted records can be restored if needed  
✅ **Compliance** - Supports regulatory requirements for data retention  
✅ **Referential Integrity** - Foreign keys don't break when records are soft deleted  

## Future Enhancements

1. **Restore Functionality** - Add endpoints to restore soft-deleted records
2. **Admin Dashboard** - Show deleted records with audit info and restore options
3. **Scheduled Purging** - Implement permanent deletion of records after X days/months
4. **Audit Reporting** - Generate reports of all deletions for compliance

## Running Migrations

```bash
# Apply migration
npx sequelize-cli db:migrate

# To rollback soft delete changes
npx sequelize-cli db:migrate:undo --name 09-add-soft-delete.js
```

## Testing

All existing tests pass with soft delete enabled. The in-memory test environment automatically uses paranoid mode when models are configured with `paranoid: true`.
