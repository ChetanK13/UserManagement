# MySQL Configuration Guide

## Changes Made: PostgreSQL → MySQL

The project has been successfully converted from PostgreSQL to MySQL. Here are all the changes:

---

## 📝 Files Updated

### 1. **src/config/database.js**
- Changed dialect from `postgres` to `mysql`
- Updated default port from `5432` to `3306`
- Updated default username from `postgres` to `root`
- Updated default password from `postgres` to `root`
- Added `dialectOptions` for UTF-8 support:
  ```javascript
  dialectOptions: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  }
  ```
- Adjusted connection pool: `min: 5, max: 20` (optimized for MySQL)

### 2. **.sequelizerc**
- Updated development and production dialects to `mysql`
- Changed default port to `3306`
- Changed default user to `root`
- Changed default password to `root`

### 3. **.env.example**
- Updated `DB_PORT` from `5432` to `3306`
- Updated `DB_USER` from `postgres` to `root`
- Updated `DB_PASSWORD` from `postgres` to `root`

### 4. **docker-compose.yml**
- Replaced PostgreSQL service with MySQL 8.0
- Changed health check from `pg_isready` to `mysqladmin ping`
- Updated environment variables to MySQL format:
  - `MYSQL_ROOT_PASSWORD`
  - `MYSQL_DATABASE`
  - `MYSQL_USER`
  - `MYSQL_PASSWORD`
- Changed volume name from `postgres_data` to `mysql_data`
- Updated DB_HOST in API service from `postgres` to `mysql`

### 5. **package.json**
- Removed PostgreSQL driver: `pg ^8.11.3`
- Removed PostgreSQL type definitions: `pg-hstore ^2.3.4`
- Added MySQL driver: `mysql2 ^3.6.5`

---

## 🚀 Setup Instructions

### Local Development with MySQL

```bash
# 1. Install dependencies
npm install

# 2. Create .env file from template
cp .env.example .env

# 3. Configure for your MySQL installation
# Edit .env with your MySQL credentials:
# DB_HOST=localhost
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_NAME=user_management

# 4. Create database (MySQL CLI)
mysql -u root -p -e "CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 5. Run migrations
npx sequelize-cli db:migrate

# 6. Seed initial data
npx sequelize-cli db:seed:all

# 7. Start development server
npm run dev
```

### Docker Deployment

```bash
# 1. Create .env file from template
cp .env.example .env

# 2. Update .env if needed (optional for Docker):
# DB_USER=app_user
# DB_PASSWORD=app_password
# DB_PORT=3306

# 3. Start with docker-compose
docker-compose up -d

# 4. Check if services are running
docker-compose ps

# 5. Run migrations
docker-compose exec api npx sequelize-cli db:migrate

# 6. Seed data
docker-compose exec api npx sequelize-cli db:seed:all

# 7. Check API health
curl http://localhost:3000/health
```

---

## 🔧 MySQL Installation (if needed)

### macOS (Homebrew)
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

### Ubuntu/Debian
```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation
sudo systemctl start mysql
```

### Windows
Download from: https://dev.mysql.com/downloads/mysql/

---

## 📋 Initial MySQL Setup

```bash
# Connect to MySQL
mysql -u root -p

# In MySQL CLI:
CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'app_password';
GRANT ALL PRIVILEGES ON user_management.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## 🔄 Environment Variables

### .env (Local Development)
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=user_management
DB_USER=root
DB_PASSWORD=your_mysql_password
```

### Docker Environment
```env
# Database Configuration
DB_HOST=mysql
DB_PORT=3306
DB_NAME=user_management_db
DB_USER=app_user
DB_PASSWORD=app_password
```

---

## ✅ Verification Checklist

- [x] MySQL driver installed (`mysql2`)
- [x] Database configuration updated
- [x] Environment templates updated
- [x] Docker compose configured for MySQL
- [x] Connection pooling optimized for MySQL
- [x] UTF-8 charset configured
- [x] All models compatible with MySQL

---

## ⚙️ MySQL-Specific Considerations

### 1. **Charset & Collation**
- Using `utf8mb4` for full UTF-8 support (emojis, etc.)
- Collation: `utf8mb4_unicode_ci` for case-insensitive comparisons

### 2. **Connection Pooling**
- Min: 5 connections
- Max: 20 connections
- Optimized for MySQL's default `max_connections = 151`

### 3. **Data Types**
- All ENUM types are supported natively in MySQL
- TEXT fields default to `longtext` in Sequelize for MySQL
- UUIDs stored as CHAR(36)

### 4. **JSON Support**
- MySQL 5.7+ includes native JSON support
- Used for `passwordHistory` and `changes` fields

### 5. **Indexes**
- All existing indexes are compatible with MySQL
- No changes needed to migration files

---

## 🐛 Troubleshooting

### Connection Refused
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Ensure MySQL is running
```bash
sudo systemctl status mysql    # Linux
brew services list mysql       # macOS
```

### Access Denied
```
Error: Access denied for user 'root'@'localhost'
```
**Solution**: Check credentials in .env and verify MySQL user exists

### Database Already Exists
```bash
# Drop and recreate
mysql -u root -p -e "DROP DATABASE user_management;"
mysql -u root -p -e "CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Collation Issues
```sql
-- Fix collation
ALTER DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## 📚 Documentation Updates

For MySQL-specific deployment and configuration, refer to:
- **DEPLOYMENT_GUIDE.md** - Updated for MySQL
- **SETUP_GUIDE.md** - Updated with MySQL instructions
- **QUICK_REFERENCE.md** - Updated with MySQL commands

---

## 🎯 Next Steps

1. ✅ Update npm packages: `npm install`
2. ✅ Configure .env with MySQL credentials
3. ✅ Create MySQL database
4. ✅ Run migrations: `npx sequelize-cli db:migrate`
5. ✅ Seed data: `npx sequelize-cli db:seed:all`
6. ✅ Start server: `npm run dev`

---

**Database successfully migrated from PostgreSQL to MySQL!** 🎉
