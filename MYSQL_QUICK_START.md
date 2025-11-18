# MySQL Quick Reference Card

## 🚀 Quick Start Commands

### Database Setup
```bash
# Connect to MySQL
mysql -u root -p

# Create database with UTF-8
CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create app user (Docker/Production)
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'app_password';
GRANT ALL PRIVILEGES ON user_management.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;

# List all databases
SHOW DATABASES;

# Exit MySQL
EXIT;
```

### Application Setup
```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Run migrations
npx sequelize-cli db:migrate

# Seed data
npx sequelize-cli db:seed:all

# Start development
npm run dev
```

### Docker Commands
```bash
# Start MySQL + API
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f mysql

# Connect to MySQL container
docker-compose exec mysql mysql -uroot -p

# Run migrations in Docker
docker-compose exec api npx sequelize-cli db:migrate
```

---

## 🔧 Environment Variables

### .env (Local Development)
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=user_management
DB_USER=root
DB_PASSWORD=your_password
```

### Docker Environment
```env
DB_HOST=mysql
DB_PORT=3306
DB_NAME=user_management_db
DB_USER=app_user
DB_PASSWORD=app_password
```

---

## 📊 MySQL Connection Details

| Parameter | Value |
|-----------|-------|
| **Port** | 3306 |
| **Default User** | root |
| **Driver** | mysql2 |
| **Charset** | utf8mb4 |
| **Collation** | utf8mb4_unicode_ci |
| **Pool Min** | 5 |
| **Pool Max** | 20 |

---

## 🐛 Troubleshooting

### Check MySQL Status
```bash
# Linux/macOS
sudo systemctl status mysql
brew services list        # macOS

# Test connection
mysql -u root -p         # Should connect successfully
```

### Reset MySQL Password
```bash
# macOS
brew services stop mysql
mysqld_safe --skip-grant-tables
# In new terminal:
mysql -u root
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
EXIT;
```

### Drop & Recreate Database
```bash
mysql -u root -p
DROP DATABASE user_management;
CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Check Database Size
```sql
SELECT 
  table_schema AS 'Database',
  ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'user_management'
GROUP BY table_schema;
```

---

## 📈 Performance Monitoring

### View Active Connections
```sql
SHOW PROCESSLIST;
```

### Check Table Status
```sql
SHOW TABLE STATUS FROM user_management;
```

### View Indexes
```sql
SHOW INDEXES FROM users;
```

### Optimize Tables
```sql
OPTIMIZE TABLE users, roles, permissions, departments, login_links, audit_logs, user_roles, role_permissions;
```

---

## 🔐 User Permissions

### Grant Specific Privileges
```sql
-- Full privileges on database
GRANT ALL PRIVILEGES ON user_management.* TO 'app_user'@'localhost';

-- Read-only access
GRANT SELECT ON user_management.* TO 'read_only'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;
```

### Check User Privileges
```sql
SHOW GRANTS FOR 'app_user'@'localhost';
```

---

## 📋 Useful MySQL Queries

### Database Info
```sql
-- Show all databases
SHOW DATABASES;

-- Select database
USE user_management;

-- Show all tables
SHOW TABLES;

-- Show table structure
DESCRIBE users;
```

### Data Queries
```sql
-- Count total users
SELECT COUNT(*) FROM users;

-- View users with roles
SELECT u.*, GROUP_CONCAT(r.name) as roles
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
GROUP BY u.id;

-- Check audit logs
SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10;
```

---

## 💾 Backup & Restore

### Backup Database
```bash
# Full backup
mysqldump -u root -p user_management > backup.sql

# Backup with structure only
mysqldump -u root -p --no-data user_management > schema.sql

# Backup specific table
mysqldump -u root -p user_management users > users_backup.sql
```

### Restore Database
```bash
# Restore full backup
mysql -u root -p user_management < backup.sql

# Restore specific table
mysql -u root -p user_management < users_backup.sql
```

---

## 🔄 Sequelize Commands

### Migrations
```bash
# Create migration
npx sequelize-cli migration:create --name create-users

# Run all pending migrations
npx sequelize-cli db:migrate

# Undo last migration
npx sequelize-cli db:migrate:undo

# Undo all migrations
npx sequelize-cli db:migrate:undo:all
```

### Seeders
```bash
# Create seeder
npx sequelize-cli seed:create --name demo-users

# Run all seeders
npx sequelize-cli db:seed:all

# Undo last seeder
npx sequelize-cli db:seed:undo

# Undo all seeders
npx sequelize-cli db:seed:undo:all
```

### Database Sync
```bash
# Authenticate connection
npx sequelize-cli db:authenticate
```

---

## 🎯 Port References

| Service | Port | Host |
|---------|------|------|
| MySQL | 3306 | localhost |
| API | 3000 | localhost |
| Nginx (Docker) | 80 | localhost |
| Nginx (HTTPS) | 443 | localhost |

---

## ✅ Verification Checklist

Before deploying:
- [ ] MySQL is running
- [ ] Database created with UTF-8
- [ ] App user created with proper permissions
- [ ] .env file configured
- [ ] npm dependencies installed
- [ ] Migrations run successfully
- [ ] Data seeded
- [ ] API starts without errors
- [ ] Health check responds: `curl http://localhost:3000/health`

---

**Last Updated**: November 2025  
**Database**: MySQL 8.0  
**Charset**: utf8mb4  
**Status**: Ready to Use ✅
