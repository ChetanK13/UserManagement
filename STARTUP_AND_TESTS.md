# 🚀 Complete Startup & Testing Guide

## Overview
This guide provides step-by-step instructions to start the **Auth & User Management Service** and run all test cases.

---

## 📋 Prerequisites

Before starting, ensure you have:
- **Node.js** v16+ installed
- **npm** v8+ installed
- **MySQL 8.0+** running locally or configured
- **Redis** (optional, for token storage)

### Check Prerequisites
```bash
node --version      # Should be v16 or higher
npm --version       # Should be v8 or higher
mysql --version     # Should be v8.0 or higher
```

---

## 🔧 Step 1: Environment Setup

### 1.1 Create `.env` File
```bash
cp .env.example .env
```

### 1.2 Configure Database Connection

Edit `.env` file with your database credentials:
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=user_management
DB_USER=root
DB_PASSWORD=root  # Change to your MySQL password
```

### 1.3 Generate JWT Secret

```bash
# Generate a strong random JWT secret
openssl rand -hex 32
```

Add the generated secret to `.env`:
```bash
JWT_SECRET=<your-generated-hex-string>
```

---

## 📦 Step 2: Install Dependencies

```bash
npm install
```

**What it does:**
- Installs all required Node packages
- Sets up project dependencies listed in `package.json`
- Installs dev dependencies (jest, nodemon, etc.)

**Expected output:**
```
added XX packages, and audited YYY packages in XXs
```

---

## 🗄️ Step 3: Database Setup

### 3.1 Create Database
```bash
# Connect to MySQL
mysql -u root -p

# Create the database
CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Exit MySQL
EXIT;
```

### 3.2 Run Migrations
```bash
npx sequelize-cli db:migrate
```

**What it does:**
- Runs all migrations in order
- Creates tables: Users, Roles, Permissions, Departments, etc.
- Sets up relationships between tables

**Expected migrations:**
```
01-create-user.js
02-create-role.js
03-create-permission.js
04-create-department.js
05-create-login-link.js
06-create-audit-log.js
07-create-user-role.js
08-create-role-permission.js
09-add-soft-delete.js
10-add-multi-organization.js
```

### 3.3 Seed Initial Data
```bash
npx sequelize-cli db:seed:all
```

**What it creates:**
- Superadmin user (email: `admin@system.local`, password: `Admin@123456`)
- System roles (Superadmin, Admin, User)
- 16 default permissions
- Sample departments

---

## ✅ Step 4: Verify Setup

### 4.1 Check Database Tables
```bash
mysql -u root -p -e "USE user_management; SHOW TABLES;"
```

**Expected tables:**
```
Users
Roles
Permissions
Departments
LoginLinks
AuditLogs
UserRoles
RolePermissions
Organizations
```

### 4.2 Verify Initial Data
```bash
mysql -u root -p -e "USE user_management; SELECT * FROM Users LIMIT 5;"
```

**Expected output:**
```
| id | email | firstName | lastName | ...
| 1  | admin@system.local | Admin | User | ...
```

---

## 🚀 Step 5: Start the Application

### 5.1 Development Mode (with Hot Reload)
```bash
npm run dev
```

**Output:**
```
Server running on port 3000
Database connected successfully
Ready to accept requests
```

### 5.2 Production Mode
```bash
npm start
```

**Service URL:** `http://localhost:3000`

### 5.3 Verify Server is Running
```bash
curl http://localhost:3000/health
```

**Expected response:**
```json
{
  "status": "ok",
  "timestamp": "2024-XX-XX..."
}
```

---

## 🧪 Step 6: Run Tests

### 6.1 Run All Tests (with Coverage)
```bash
npm test
```

**What it does:**
- Runs all test files in `tests/` directory
- Generates code coverage report
- Shows test results and coverage percentage

**Expected output:**
```
PASS  tests/health.test.js
PASS  tests/errors.test.js

Test Suites: 2 passed, 2 total
Tests:       XX passed, XX total
Coverage:    XX% statements, XX% branches, XX% functions, XX% lines
```

### 6.2 Run Tests in Watch Mode
```bash
npm run test:watch
```

**What it does:**
- Runs tests automatically when files change
- Useful during development
- Press `q` to exit

### 6.3 Run Specific Test File
```bash
npm test -- tests/health.test.js
```

### 6.4 View Coverage Report
```bash
# Generate and open coverage report in browser
npm test
open coverage/lcov-report/index.html  # On macOS
# OR
xdg-open coverage/lcov-report/index.html  # On Linux
```

---

## 📝 Step 7: Test All API Endpoints

### 7.1 Login to Get Auth Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@system.local",
    "password": "Admin@123456"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "user": {
      "id": 1,
      "email": "admin@system.local",
      "firstName": "Admin",
      "lastName": "User",
      "role": "SUPERADMIN"
    }
  }
}
```

### 7.2 Use Token in Requests
```bash
# Save token
TOKEN="<your-access-token>"

# Test protected endpoint
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN"
```

### 7.3 Import Postman Collection
1. Open Postman
2. Click **Import**
3. Select `postman_collection.json`
4. All 30+ API endpoints are ready to test

---

## 🧪 Comprehensive Test Scenarios

### Scenario 1: User Management
```bash
# 1. Create user
POST /api/users
{
  "email": "newuser@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "departmentId": 1
}

# 2. Get users
GET /api/users?page=1&limit=10

# 3. Get specific user
GET /api/users/{userId}

# 4. Update user
PUT /api/users/{userId}
{
  "firstName": "Jane",
  "status": "active"
}

# 5. Delete user (soft delete)
DELETE /api/users/{userId}

# 6. Verify user is soft deleted
GET /api/users/{userId}  # Should return 404
```

### Scenario 2: Role Management
```bash
# 1. Create role
POST /api/roles
{
  "name": "Editor",
  "description": "Content Editor",
  "level": 2
}

# 2. Get roles
GET /api/roles

# 3. Get role details
GET /api/roles/{roleId}

# 4. Assign permissions to role
POST /api/roles/{roleId}/permissions
{
  "permissions": [1, 2, 3]
}

# 5. Update role
PUT /api/roles/{roleId}
{
  "description": "Updated description"
}

# 6. Delete role
DELETE /api/roles/{roleId}
```

### Scenario 3: Permission Management
```bash
# 1. Get all permissions
GET /api/permissions

# 2. Get permissions by category
GET /api/permissions/category/USER_MANAGEMENT

# 3. Seed default permissions
POST /api/permissions/seed
```

### Scenario 4: Department Management
```bash
# 1. Create department
POST /api/departments
{
  "name": "HR",
  "description": "Human Resources",
  "level": 1
}

# 2. Get departments
GET /api/departments

# 3. Get department details
GET /api/departments/{departmentId}

# 4. Update department
PUT /api/departments/{departmentId}
{
  "name": "Human Resources"
}

# 5. Delete department
DELETE /api/departments/{departmentId}
```

### Scenario 5: Authentication
```bash
# 1. Request login link
POST /api/auth/login-link
{
  "email": "user@example.com"
}

# 2. Verify login link
POST /api/auth/verify-link
{
  "token": "link-token"
}

# 3. Login with credentials
POST /api/auth/login
{
  "email": "admin@system.local",
  "password": "Admin@123456"
}

# 4. Logout
POST /api/auth/logout
{
  "refreshToken": "refresh-token"
}

# 5. Request password reset
POST /api/auth/password/reset
{
  "email": "user@example.com"
}
```

### Scenario 6: Audit Logging
```bash
# 1. Get audit logs
GET /api/audit/logs?page=1&limit=20

# 2. Get logs for specific resource
GET /api/audit/resource/{resourceId}

# 3. Export logs (JSON)
GET /api/audit/export?format=json

# 4. Export logs (CSV)
GET /api/audit/export?format=csv
```

### Scenario 7: Authorization & Permissions
```bash
# 1. Create user without permissions
POST /api/users
{
  "email": "testuser@example.com",
  "firstName": "Test",
  "lastName": "User"
}

# 2. Assign limited role to user
PUT /api/users/{userId}
{
  "roles": [3]  # Non-admin role
}

# 3. Try to access admin-only endpoint (should fail)
GET /api/users/{userId}
Authorization: Bearer <limited-user-token>

# 4. Verify permission denied
Expected response: 403 Forbidden
```

---

## 🔍 Monitoring & Logs

### View Application Logs
```bash
# Logs are displayed in terminal where you ran npm run dev
# Look for entries like:
# [2024-XX-XX XX:XX:XX] INFO: Request to /api/users
# [2024-XX-XX XX:XX:XX] INFO: User created successfully
```

### Database Connection Check
```bash
mysql -u root -p -e "USE user_management; SELECT COUNT(*) as user_count FROM Users;"
```

### Clear All Data (Reset)
```bash
# Drop and recreate database
mysql -u root -p -e "DROP DATABASE user_management;"
mysql -u root -p -e "CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run migrations and seeds again
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'express'"
**Solution:**
```bash
npm install
```

### Issue: "ECONNREFUSED 127.0.0.1:3306"
**Solution:**
- Ensure MySQL is running: `mysql -u root -p`
- Check DB credentials in `.env`
- Verify database exists: `SHOW DATABASES;`

### Issue: "ER_ACCESS_DENIED_FOR_USER"
**Solution:**
```bash
# Check MySQL credentials
mysql -u root -p

# Update .env with correct credentials
DB_USER=root
DB_PASSWORD=your_password
```

### Issue: "Port 3000 already in use"
**Solution:**
```bash
# Use different port
npm run dev -- --port 3001

# OR kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

### Issue: "JWT token expired"
**Solution:**
- Login again to get new token
- Check JWT_SECRET is set in `.env`
- Verify JWT_ACCESS_EXPIRY setting

### Issue: Tests fail with "Cannot connect to database"
**Solution:**
- Ensure MySQL is running
- Migrations must be complete: `npx sequelize-cli db:migrate`
- Create `.env` with correct database credentials

---

## 📊 Project Commands Summary

```bash
# Installation
npm install                              # Install all dependencies

# Development
npm run dev                              # Start with hot reload
npm start                                # Start production mode

# Database
npx sequelize-cli db:migrate             # Run migrations
npx sequelize-cli db:migrate:undo        # Undo last migration
npx sequelize-cli db:seed:all            # Run all seeders
npx sequelize-cli db:seed:undo           # Undo all seeders

# Testing
npm test                                 # Run tests with coverage
npm run test:watch                       # Run tests in watch mode

# Code Quality
npm run lint                             # Check code style
npm run lint:fix                         # Fix code style automatically
```

---

## 🎯 Complete Startup Checklist

- [ ] **Prerequisites Installed**: Node.js, npm, MySQL
- [ ] **Environment Created**: `.env` file configured
- [ ] **JWT Secret Generated**: JWT_SECRET set in `.env`
- [ ] **Dependencies Installed**: `npm install` completed
- [ ] **Database Created**: `CREATE DATABASE user_management`
- [ ] **Migrations Run**: `npx sequelize-cli db:migrate`
- [ ] **Data Seeded**: `npx sequelize-cli db:seed:all`
- [ ] **Server Started**: `npm run dev` running
- [ ] **Health Check**: `curl http://localhost:3000/health` returns OK
- [ ] **Login Verified**: Can login with admin@system.local
- [ ] **Tests Passing**: `npm test` shows all tests pass
- [ ] **Postman Imported**: postman_collection.json ready
- [ ] **API Tested**: Sample endpoints working

---

## 🚀 Quick Start Command Chain

Copy and paste this complete sequence:

```bash
# 1. Install
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your database credentials

# 3. Create database
mysql -u root -p -e "CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 4. Migrations
npx sequelize-cli db:migrate

# 5. Seed data
npx sequelize-cli db:seed:all

# 6. Start development server
npm run dev

# In another terminal:
# 7. Run tests
npm test

# 8. Health check (in another terminal)
curl http://localhost:3000/health
```

---

## 📚 Related Documentation

- **[README.md](./README.md)** - Project overview
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Common commands
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - All endpoints
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Detailed test procedures
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Production setup
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Installation guide

---

## 📞 Support

For specific issues:
1. Check the **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** troubleshooting section
2. Review logs in terminal output
3. Check `.env` configuration
4. Verify database connection
5. Review code comments in `src/services/`

---

## ✨ You're All Set!

The application is now:
- ✅ Installed and configured
- ✅ Database set up with initial data
- ✅ Running on http://localhost:3000
- ✅ Ready for API testing
- ✅ All tests passing

**Next Steps:**
1. Import `postman_collection.json` into Postman
2. Try logging in with: `admin@system.local` / `Admin@123456`
3. Explore the 30+ API endpoints
4. Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for details

---

**Happy coding! 🎉**
