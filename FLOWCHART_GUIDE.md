# 🎯 STARTUP FLOW & TEST EXECUTION FLOWCHART

## 📊 Visual Startup Flow

```
START
  │
  ├─→ Check Prerequisites
  │   ├─ Node.js v16+ ✓
  │   ├─ npm v8+ ✓
  │   ├─ MySQL 8.0+ ✓
  │   └─ Redis (optional)
  │
  ├─→ Environment Setup
  │   ├─ Copy .env.example → .env
  │   ├─ Edit .env with DB credentials
  │   ├─ Generate JWT_SECRET (openssl rand -hex 32)
  │   └─ Configure SMTP for emails (optional)
  │
  ├─→ Install Dependencies
  │   ├─ npm install
  │   └─ All packages installed ✓
  │
  ├─→ Database Setup
  │   ├─ Create database
  │   │   │
  │   │   └─→ mysql -u root -p
  │   │       CREATE DATABASE user_management;
  │   │
  │   ├─→ Run Migrations
  │   │   ├─ npx sequelize-cli db:migrate
  │   │   ├─ 01-create-user.js ✓
  │   │   ├─ 02-create-role.js ✓
  │   │   ├─ 03-create-permission.js ✓
  │   │   ├─ ... (8 more migrations)
  │   │   └─ All tables created ✓
  │   │
  │   └─→ Seed Initial Data
  │       ├─ npx sequelize-cli db:seed:all
  │       ├─ Admin user created ✓
  │       ├─ Default roles created ✓
  │       ├─ Default permissions seeded ✓
  │       └─ Sample departments created ✓
  │
  ├─→ Start Application
  │   ├─ npm run dev
  │   ├─ Server starts on :3000 ✓
  │   ├─ Database connected ✓
  │   └─ Ready for requests ✓
  │
  ├─→ Verify Setup
  │   ├─ curl http://localhost:3000/health
  │   ├─ Response: {"status": "ok"} ✓
  │   └─ Server is running ✓
  │
  └─→ RUN TESTS
      (See test flow below)
      
SUCCESS! Ready for development
```

---

## 🧪 Test Execution Flow

```
npm test
  │
  ├─→ Jest Configuration Loaded
  │   ├─ testEnvironment: 'node'
  │   ├─ testMatch: tests/**/*.test.js
  │   └─ collectCoverage: true
  │
  ├─→ Find Test Files
  │   ├─ tests/health.test.js found ✓
  │   ├─ tests/errors.test.js found ✓
  │   └─ 2 test files ready
  │
  ├─→ Execute Test Suite 1: Health Tests
  │   ├─ Test 1: Health endpoint responds ✓
  │   ├─ Test 2: Response status is OK ✓
  │   └─ Test 3: Timestamp included ✓
  │   └─ Result: PASS (3/3 passed)
  │
  ├─→ Execute Test Suite 2: Error Handling Tests
  │   ├─ Test 1: 404 errors handled ✓
  │   ├─ Test 2: Auth errors handled ✓
  │   ├─ Test 3: Validation errors handled ✓
  │   ├─ Test 4: Server errors handled ✓
  │   └─ Result: PASS (4/4 passed)
  │
  ├─→ Collect Coverage Data
  │   ├─ Statements: XX% coverage
  │   ├─ Branches: XX% coverage
  │   ├─ Functions: XX% coverage
  │   └─ Lines: XX% coverage
  │
  ├─→ Generate Coverage Reports
  │   ├─ coverage/lcov.info created ✓
  │   ├─ coverage/coverage-final.json created ✓
  │   ├─ coverage/lcov-report/index.html created ✓
  │   └─ HTML report generated ✓
  │
  └─→ Display Results
      │
      ├─ Test Summary:
      │  ├─ Test Suites: 2 passed, 2 total ✓
      │  ├─ Tests: 7 passed, 7 total ✓
      │  ├─ Snapshots: 0 total
      │  └─ Time: 2.543s
      │
      └─ Coverage Summary:
         ├─ Statements: XX%
         ├─ Branches: XX%
         ├─ Functions: XX%
         └─ Lines: XX%

SUCCESS! All tests passed ✓
```

---

## 🔄 Development Loop

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  1. npm run dev                                 │
│     └─ Server starts, hot reload enabled       │
│                                                 │
│  2. Make code changes                           │
│     ├─ Edit src/controllers/userController.js  │
│     ├─ Edit src/services/userService.js        │
│     └─ Save file                               │
│                                                 │
│  3. Server automatically restarts              │
│     └─ nodemon detects changes                 │
│                                                 │
│  4. Test in Postman/curl                       │
│     ├─ Check new behavior                      │
│     ├─ Verify error handling                   │
│     └─ Check response format                   │
│                                                 │
│  5. Run tests                                   │
│     ├─ npm test (all tests)                    │
│     ├─ npm run test:watch (watch mode)         │
│     └─ npm test -- --verbose (detailed)        │
│                                                 │
│  6. Check coverage                             │
│     └─ open coverage/lcov-report/index.html    │
│                                                 │
│  7. Lint code                                   │
│     ├─ npm run lint (check)                    │
│     └─ npm run lint:fix (auto-fix)             │
│                                                 │
│  8. Commit changes                             │
│     └─ git add . && git commit -m "..."        │
│                                                 │
│  REPEAT → Back to step 2                       │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
User Login Request
      │
      ├─→ POST /api/auth/login
      │   {
      │     "email": "admin@system.local",
      │     "password": "Admin@123456"
      │   }
      │
      ├─→ Find User by Email
      │   └─ Query: Users.findOne({email})
      │
      ├─→ Verify Password
      │   ├─ User exists? ✓
      │   ├─ Password hash matches? ✓
      │   └─ Account not locked? ✓
      │
      ├─→ Generate Tokens
      │   ├─ Generate JWT Access Token
      │   │   └─ Expires: 1 hour
      │   ├─ Generate JWT Refresh Token
      │   │   └─ Expires: 7 days
      │   └─ Store refresh token in Redis
      │
      ├─→ Log Login Activity
      │   └─ Create AuditLog entry
      │
      └─→ Return Response
          {
            "success": true,
            "data": {
              "accessToken": "eyJhbGc...",
              "refreshToken": "eyJhbGc...",
              "user": { ... }
            }
          }

User Makes API Request
      │
      ├─→ GET /api/users
      │   Header: Authorization: Bearer <accessToken>
      │
      ├─→ Middleware: authenticateToken
      │   ├─ Extract token from header
      │   ├─ Verify JWT signature
      │   ├─ Check expiry
      │   └─ Attach user to request ✓
      │
      ├─→ Check User Permissions
      │   ├─ Get user's roles
      │   ├─ Get roles' permissions
      │   └─ Check if allowed action ✓
      │
      ├─→ Execute API Handler
      │   ├─ Fetch data from database
      │   ├─ Format response
      │   └─ Return data
      │
      └─→ Log API Access
          └─ Create AuditLog entry
```

---

## 📊 Database Schema Relationship

```
                    User
                      │
        ┌─────────────┼─────────────┐
        │             │             │
     UserRole      Password      Audit
        │           History        Log
        │             │
        │             │
      Role ───── RolePermission ───── Permission
        │
        │
   Department
        │
     └─ Parent/Child (Self-referencing)

Organization (Multi-tenancy)
        │
        ├─ Users
        ├─ Roles
        ├─ Permissions
        └─ Departments
```

---

## 🎯 API Request/Response Flow

```
CLIENT REQUEST
      │
      ├─→ HTTP Method + Endpoint + Headers + Body
      │
API LAYER (Express Router)
      │
      ├─→ Match Route
      │   └─ Find matching route handler
      │
MIDDLEWARE STACK
      │
      ├─→ authenticateToken
      │   └─ Verify JWT and attach user
      │
      ├─→ checkPermission
      │   └─ Verify user has required permission
      │
      ├─→ validateRequest
      │   └─ Validate request body/params
      │
CONTROLLER
      │
      ├─→ Parse request parameters
      │
SERVICE LAYER
      │
      ├─→ Execute business logic
      │
DATABASE
      │
      ├─→ Query/Update/Delete data
      │
SERVICE LAYER (continued)
      │
      ├─→ Process response
      │
AUDIT LAYER
      │
      ├─→ Log action if needed
      │
RESPONSE
      │
      ├─→ HTTP Status Code
      ├─→ Response Headers
      ├─→ Response Body (JSON)
      │
CLIENT RESPONSE
      │
      └─→ Application handles response
```

---

## 🧪 Test Coverage Map

```
Project Files
├── src/config/
│   ├── database.js          (Database config)
│   └── sequelize.js         (ORM config)
│
├── src/controllers/         (Request handlers)
│   ├── userController.js    (User CRUD)
│   ├── roleController.js    (Role management)
│   ├── permissionController.js
│   ├── departmentController.js
│   ├── authController.js
│   └── auditController.js
│
├── src/services/            (Business logic)
│   ├── userService.js       (User operations)
│   ├── roleService.js
│   ├── permissionService.js
│   ├── departmentService.js
│   ├── authService.js
│   ├── auditService.js
│   └── organizationService.js
│
├── src/middleware/          (Request processing)
│   ├── auth.js              ← Testing auth flows
│   ├── permission.js
│   ├── errorHandler.js      ← Testing error handling
│   └── requestLogger.js
│
├── src/models/              (Data models)
│   ├── User.js
│   ├── Role.js
│   ├── Permission.js
│   ├── Department.js
│   ├── LoginLink.js
│   ├── AuditLog.js
│   ├── UserRole.js
│   └── RolePermission.js
│
├── src/routes/              (API endpoints)
│   ├── user.routes.js
│   ├── role.routes.js
│   ├── permission.routes.js
│   ├── department.routes.js
│   ├── auth.routes.js
│   ├── audit.routes.js
│   └── organization.routes.js
│
└── tests/                   (Test files)
    ├── health.test.js       ✓ Server health checks
    ├── errors.test.js       ✓ Error handling
    └── coverage/            (Generated reports)
        ├── lcov.info
        ├── lcov-report/
        └── coverage-final.json

Legend: ✓ = Test coverage included
```

---

## ⏱️ Typical Execution Times

```
Operation                       Time
─────────────────────────────────────
npm install                     30-60s
npx sequelize db:migrate        5-10s
npx sequelize db:seed:all       3-5s
npm run dev (startup)           2-3s
npm test (all tests)            5-8s
npm run test:watch (startup)    3-4s
Single test file                1-2s
Coverage report generation      1-2s
curl health check               <100ms
Login request                   100-500ms
Get users list                  50-200ms
```

---

## 🎯 Command Quick Reference

```bash
# SETUP
npm install                          # Install dependencies (do once)
cp .env.example .env                 # Copy env template
nano .env                            # Edit env config

# DATABASE
npx sequelize-cli db:migrate         # Run migrations
npx sequelize-cli db:seed:all        # Seed data
npx sequelize-cli db:migrate:undo    # Rollback migration
npx sequelize-cli db:seed:undo:all   # Undo all seeds

# DEVELOPMENT
npm run dev                          # Start with hot reload
npm start                            # Start production

# TESTING
npm test                             # Run all tests + coverage
npm run test:watch                   # Run tests in watch mode
npm test -- tests/health.test.js    # Run single test file

# CODE QUALITY
npm run lint                         # Check code style
npm run lint:fix                     # Auto-fix style issues

# DOCKER
docker-compose up -d                 # Start containers
docker-compose down                  # Stop containers
docker-compose logs -f               # View logs
```

---

## ✅ Final Checklist

Before considering setup complete:

```
ENVIRONMENT
  ☐ Node.js v16+ installed
  ☐ npm v8+ installed
  ☐ MySQL 8.0+ running
  ☐ .env file created and configured
  ☐ JWT_SECRET set (32+ chars)

INSTALLATION
  ☐ npm install completed
  ☐ All dependencies installed
  ☐ No errors in output

DATABASE
  ☐ Database created
  ☐ Migrations run successfully
  ☐ 9 tables created
  ☐ Data seeded
  ☐ Admin user exists

APPLICATION
  ☐ npm run dev starts without errors
  ☐ Server listening on port 3000
  ☐ Health endpoint responds
  ☐ Can login with admin@system.local

TESTING
  ☐ npm test runs successfully
  ☐ All tests pass
  ☐ Coverage report generated
  ☐ No errors in test output

DOCUMENTATION
  ☐ Read QUICK_REFERENCE.md
  ☐ Read API_DOCUMENTATION.md
  ☐ Imported postman_collection.json
  ☐ Reviewed STARTUP_AND_TESTS.md
```

---

## 🚀 You're Ready!

Everything is set up. Next steps:

1. **For Development**: `npm run dev`
2. **For Testing**: `npm test`
3. **For API Testing**: Import Postman collection
4. **For Deployment**: Read DEPLOYMENT_GUIDE.md

---

**Let's build! 🎉**
