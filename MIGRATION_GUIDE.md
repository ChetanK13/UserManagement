# Migration Guide - Migrating to Auth & User Management Service

## Table of Contents
1. [Migration Overview](#migration-overview)
2. [Pre-Migration Planning](#pre-migration-planning)
3. [Data Mapping](#data-mapping)
4. [Migration Strategies](#migration-strategies)
5. [Rollback Procedures](#rollback-procedures)
6. [Post-Migration Validation](#post-migration-validation)
7. [Common Issues](#common-issues)

---

## Migration Overview

This guide covers migrating from:
- **Legacy authentication systems** → JWT-based auth
- **Flat user lists** → Department-based hierarchies
- **Simple permissions** → Role-Based Access Control (RBAC)
- **Manual audit logs** → Automated audit trails

### Key Changes
1. **Authentication**: Move from API keys/session-based to JWT
2. **User Structure**: Add department, roles, status fields
3. **Permissions**: Introduce resource-action based permissions
4. **Audit**: Automatic tracking of all changes

---

## Pre-Migration Planning

### Step 1: Audit Current System

```sql
-- Count existing records
SELECT 'Users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'Permissions', COUNT(*) FROM permissions
UNION ALL
SELECT 'Audit Logs', COUNT(*) FROM audit_logs;

-- Identify gaps
SELECT * FROM users WHERE email IS NULL;  -- Required field
SELECT * FROM users WHERE created_at IS NULL;
```

### Step 2: Document Current State

```bash
# Export schema
pg_dump --schema-only old_database > schema_backup.sql

# Export data (CSV format for easier import)
COPY users TO STDOUT WITH CSV HEADER > users_backup.csv;
COPY permissions TO STDOUT WITH CSV HEADER > permissions_backup.csv;
```

### Step 3: Plan Cutover Window

```markdown
## Migration Cutover Plan

**Date**: [Date]
**Estimated Duration**: 2-4 hours
**Affected Users**: [Count]
**Rollback Window**: [Time period]

### Schedule
- 00:00 - Start maintenance window
- 00:15 - Backup old database
- 00:30 - Run data migration scripts
- 00:45 - Validate data integrity
- 01:00 - Start new service
- 01:15 - DNS/Load balancer switch
- 01:30 - Monitor and validate
- 02:00 - End maintenance window
```

---

## Data Mapping

### User Data Mapping

**Old Schema** → **New Schema**

```javascript
// Old user structure
{
  id: 1,
  username: "john.doe",
  email: "john@example.com",
  password_hash: "bcrypt_hash",
  created_at: "2023-01-01T10:00:00Z"
}

// New user structure
{
  id: "550e8400-e29b-41d4-a716-446655440000",
  email: "john@example.com",
  firstName: "John",
  lastName: "Doe",
  password: "bcrypt_hash",  // Keep existing hash if bcrypt
  status: "active",
  departmentId: "dept_uuid",
  loginAttempts: 0,
  lockedUntil: null,
  deletedAt: null,
  createdAt: "2023-01-01T10:00:00Z",
  updatedAt: "2024-01-15T10:00:00Z"
}
```

### Permission Data Mapping

**Old Schema** → **New Schema**

```javascript
// Old permission structure
{
  id: 1,
  name: "user_create",
  description: "Create users"
}

// New permission structure
{
  id: "550e8400-e29b-41d4-a716-446655440001",
  name: "CREATE_USER",
  resource: "user",
  action: "create",
  category: "user_management",
  description: "Create new users"
}
```

### Role Data Mapping

**Old Schema** → **New Schema**

```javascript
// Old role structure
{
  id: 1,
  name: "Admin",
  permissions: [1, 2, 3]  // IDs of permissions
}

// New role structure
{
  id: "550e8400-e29b-41d4-a716-446655440002",
  name: "Admin",
  description: "Administrator role",
  level: 0,
  isSystemRole: true,
  permissions: ["550e8400-e29b-41d4-a716-446655440001", ...]
}
```

---

## Migration Strategies

### Strategy 1: Parallel Run (Low Risk)

Run both systems simultaneously, gradually redirect traffic.

```
[Old Service] ←→ [Shared Database]
      ↓
[New Service] ←→ [New Database - Synchronized]
      ↓
[Shared Cache - Invalidation on updates]

Timeline: 2-4 weeks
Risk: Low
Effort: High
```

#### Implementation

```javascript
// In API gateway or middleware
const USE_NEW_SERVICE = process.env.USE_NEW_SERVICE === 'true';

app.post('/api/users', async (req, res) => {
  if (USE_NEW_SERVICE) {
    // Route to new service
    return newUserService.create(req.body);
  }
  // Route to old service
  return oldUserService.create(req.body);
});
```

Gradually increase traffic:
```
Week 1: 10% new service
Week 2: 25% new service
Week 3: 50% new service
Week 4: 100% new service, disable old service
```

### Strategy 2: Big Bang Migration (Medium Risk)

Complete cutover during maintenance window.

```
[Old Service] → STOP
       ↓
[Data Migration Scripts]
       ↓
[New Service] → START

Timeline: 1 cutover window (2-4 hours)
Risk: Medium
Effort: Medium
```

#### Implementation

```bash
#!/bin/bash

# Migration script: migrate.sh

echo "Starting migration..."

# Step 1: Backup old database
pg_dump old_db > /backups/old_db_$(date +%Y%m%d_%H%M%S).sql

# Step 2: Create new database
createdb new_db

# Step 3: Initialize new schema
psql -d new_db -f schema.sql

# Step 4: Migrate data
node scripts/migrate-users.js
node scripts/migrate-roles.js
node scripts/migrate-permissions.js
node scripts/migrate-audit-logs.js

# Step 5: Validate
node scripts/validate-migration.js

# Step 6: Enable new service
systemctl start user_management_service

echo "Migration completed"
```

### Strategy 3: Gradual Feature Rollout (Low Risk)

Migrate features one at a time.

```
Phase 1: Migrate authentication only
Phase 2: Migrate user management
Phase 3: Migrate role/permission system
Phase 4: Enable audit logging

Timeline: 4 weeks
Risk: Low
Effort: Medium
```

---

## Migration Scripts

### User Migration Script

```javascript
// scripts/migrate-users.js

const sequelize = require('../src/config/database');
const User = require('../src/models/User');
const { v4: uuidv4 } = require('uuid');

async function migrateUsers() {
  try {
    console.log('Starting user migration...');

    // Connect to old database
    const oldDb = require('pg').Pool;
    const pool = new oldDb({
      host: process.env.OLD_DB_HOST,
      user: process.env.OLD_DB_USER,
      password: process.env.OLD_DB_PASSWORD,
      database: process.env.OLD_DB_NAME
    });

    // Fetch old users
    const result = await pool.query('SELECT * FROM users');
    const oldUsers = result.rows;

    console.log(`Found ${oldUsers.length} users to migrate`);

    // Migrate each user
    for (const oldUser of oldUsers) {
      const newUser = await User.create({
        id: uuidv4(),
        email: oldUser.email,
        firstName: oldUser.first_name || 'Unknown',
        lastName: oldUser.last_name || 'User',
        password: oldUser.password_hash,
        status: oldUser.active ? 'active' : 'inactive',
        loginAttempts: 0,
        lockedUntil: null,
        createdAt: oldUser.created_at,
        updatedAt: oldUser.updated_at
      });

      console.log(`✓ Migrated user: ${oldUser.email}`);
    }

    console.log('✓ User migration completed');
    await pool.end();

  } catch (error) {
    console.error('✗ User migration failed:', error);
    throw error;
  }
}

// Run migration
if (require.main === module) {
  migrateUsers()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = migrateUsers;
```

### Validation Script

```javascript
// scripts/validate-migration.js

async function validateMigration() {
  const sequelize = require('../src/config/database');
  const oldDb = require('pg').Pool;

  try {
    console.log('Starting migration validation...');

    // Count records
    const User = require('../src/models/User');
    const Role = require('../src/models/Role');

    const oldPool = new oldDb({
      host: process.env.OLD_DB_HOST,
      database: process.env.OLD_DB_NAME,
      user: process.env.OLD_DB_USER,
      password: process.env.OLD_DB_PASSWORD
    });

    // Compare counts
    const oldUserCount = (await oldPool.query('SELECT COUNT(*) FROM users')).rows[0].count;
    const newUserCount = await User.count();

    console.log(`Old users: ${oldUserCount}, New users: ${newUserCount}`);

    if (oldUserCount !== newUserCount) {
      throw new Error('User count mismatch!');
    }

    // Validate data integrity
    const oldUsers = (await oldPool.query('SELECT email FROM users ORDER BY email')).rows;
    const newUsers = await User.findAll({ attributes: ['email'], raw: true });

    const oldEmails = oldUsers.map(u => u.email).sort();
    const newEmails = newUsers.map(u => u.email).sort();

    if (JSON.stringify(oldEmails) !== JSON.stringify(newEmails)) {
      throw new Error('Email mismatch between databases!');
    }

    console.log('✓ Validation passed');
    await oldPool.end();

  } catch (error) {
    console.error('✗ Validation failed:', error.message);
    throw error;
  }
}

if (require.main === module) {
  validateMigration()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
```

---

## Rollback Procedures

### Immediate Rollback (< 5 minutes)

```bash
#!/bin/bash

echo "Rolling back to old service..."

# 1. Stop new service
systemctl stop user_management_service

# 2. Restore database backup
pg_restore -d old_db /backups/old_db_backup.sql

# 3. Start old service
systemctl start old_user_service

# 4. Verify
curl http://old-service:3000/health

echo "Rollback completed"
```

### Database Rollback (Data Issues)

```bash
#!/bin/bash

# If data corruption occurred during migration

# Stop application
systemctl stop user_management_service

# Restore from backup
pg_restore -d user_management /backups/pre_migration_backup.dump

# Verify
psql -d user_management -c "SELECT COUNT(*) FROM users;"

# Restart
systemctl start user_management_service
```

---

## Post-Migration Validation

### Checklist

```markdown
## Post-Migration Validation Checklist

### Data Integrity
- [ ] User count matches old system
- [ ] Email addresses are correct and unique
- [ ] Passwords hash correctly (test login)
- [ ] Department assignments are accurate
- [ ] Role assignments are preserved
- [ ] Audit logs created for migration events

### Functionality
- [ ] Login works with existing passwords
- [ ] JWT tokens are generated correctly
- [ ] Token expiry works
- [ ] Password reset functionality works
- [ ] User creation/update works
- [ ] Role and permission assignment works

### Performance
- [ ] API response times acceptable (< 500ms)
- [ ] Database queries optimized
- [ ] No N+1 query problems
- [ ] Connection pooling working

### Security
- [ ] HTTPS/TLS working
- [ ] CORS properly configured
- [ ] API rate limiting enabled
- [ ] Sensitive data not logged
- [ ] SQL injection protection active

### Monitoring
- [ ] Application logs active
- [ ] Error alerts configured
- [ ] Performance metrics tracked
- [ ] Database backups scheduled
```

### Automated Tests

```javascript
// tests/migration.test.js

describe('Migration Validation', () => {
  it('should have all users migrated', async () => {
    const count = await User.count();
    expect(count).toBeGreaterThan(0);
  });

  it('should verify email uniqueness', async () => {
    const users = await User.findAll();
    const emails = users.map(u => u.email);
    const unique = new Set(emails);
    expect(unique.size).toBe(emails.length);
  });

  it('should allow login with existing password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@system.local',
        password: 'Admin@123456'
      });
    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveProperty('tokens');
  });

  it('should preserve user roles', async () => {
    const user = await User.findOne({
      include: ['roles']
    });
    expect(user.roles.length).toBeGreaterThan(0);
  });
});
```

---

## Common Issues

### Issue 1: Password Hashes Don't Match

**Problem**: Users can't login after migration

```
Error: Authentication failed - invalid password
```

**Cause**: Password hash format incompatible

**Solution**:
```javascript
// Create migration utility for password hashes

const bcrypt = require('bcryptjs');

async function migratePasswordHash(oldHash) {
  // If old hash is bcrypt, it will work as-is
  if (oldHash.startsWith('$2a$') || oldHash.startsWith('$2b$')) {
    return oldHash;  // Already bcrypt
  }

  // If old hash is SHA-256 or other format
  // You must force password reset
  return null;  // User must reset password
}
```

### Issue 2: UUID Conflicts

**Problem**: UUID collisions or conflicts

```
Error: duplicate key value violates unique constraint
```

**Solution**:
```javascript
const { v4: uuidv4 } = require('uuid');

// Generate UUID v4 for collision safety
const uniqueId = uuidv4();

// Verify uniqueness
const existing = await User.findByPk(uniqueId);
if (existing) {
  const newId = uuidv4();  // Regenerate
}
```

### Issue 3: Foreign Key Violations

**Problem**: Department/Role references broken after migration

```
Error: insert or update on table "users" violates foreign key constraint
```

**Solution**:
```javascript
// Migrate in correct order: parent records first

1. Create system roles first
2. Migrate users
3. Migrate user-role associations
4. Then audit logs

// Or disable constraints temporarily
ALTER TABLE users DISABLE TRIGGER ALL;
// ... do migration ...
ALTER TABLE users ENABLE TRIGGER ALL;
```

### Issue 4: Performance Degradation

**Problem**: New system slower than old system

**Investigation**:
```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT u.* FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id;

-- Check for missing indexes
SELECT * FROM pg_indexes WHERE tablename = 'users';

-- Check query execution times
SELECT query, calls, mean_time FROM pg_stat_statements
WHERE query LIKE '%users%'
ORDER BY mean_time DESC;
```

**Solution**:
```sql
-- Add missing indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_department_id ON users(department_id);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);

-- Vacuum and analyze
VACUUM ANALYZE users;
```

---

## Success Criteria

Migration is successful when:

✅ All users successfully migrated
✅ All users can login
✅ Authentication tokens work correctly
✅ Audit logs created for all operations
✅ Performance meets SLAs
✅ No data loss observed
✅ Rollback not needed for more than 1 hour
✅ System stable for 24 hours post-migration

---

## Post-Migration Tasks

```markdown
### Day 1 (Post-Migration)
- [ ] Monitor all system metrics
- [ ] Verify user complaints/issues
- [ ] Check database size and performance
- [ ] Validate backup procedures

### Week 1
- [ ] Review audit logs for migration events
- [ ] Optimize slow queries if any
- [ ] Update documentation for new system
- [ ] Train support team on new service

### Month 1
- [ ] Archive old database backups
- [ ] Decommission old service
- [ ] Perform security audit
- [ ] Optimize based on usage patterns
```

---

For detailed information on specific systems, contact the DevOps team or refer to DEPLOYMENT_GUIDE.md
