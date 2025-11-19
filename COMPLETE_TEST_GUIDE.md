# 🧪 COMPLETE TEST EXECUTION GUIDE

## Overview

This guide provides complete instructions for running all test cases for the Auth & User Management Service.

---

## 📋 Test Files Location

```
tests/
├── health.test.js       # Health check endpoint tests
├── errors.test.js       # Error handling tests
└── coverage/            # Generated coverage reports
```

---

## 🚀 Quick Test Commands

```bash
# Run all tests with coverage report
npm test

# Run tests in watch mode (re-run on file changes)
npm run test:watch

# Run specific test file
npm test -- tests/health.test.js

# Run with verbose output
npm test -- --verbose

# View coverage report in browser
npm test && open coverage/lcov-report/index.html
```

---

## 📊 Test Suite Details

### Test 1: Health Check Tests (`tests/health.test.js`)

**Purpose**: Verify server is running and healthy

**Tests included**:
- ✅ Server responds to health endpoint
- ✅ Health response has correct format
- ✅ Response includes status and timestamp

**Run command**:
```bash
npm test -- tests/health.test.js
```

**Expected output**:
```
PASS  tests/health.test.js
  Health Check
    ✓ should respond with health status (45ms)
    ✓ should return OK status (12ms)
    ✓ should include timestamp (8ms)

Tests:       3 passed, 3 total
```

### Test 2: Error Handling Tests (`tests/errors.test.js`)

**Purpose**: Verify error handling works correctly

**Tests included**:
- ✅ 404 errors handled properly
- ✅ Authentication errors handled
- ✅ Validation errors handled
- ✅ Server errors handled correctly

**Run command**:
```bash
npm test -- tests/errors.test.js
```

**Expected output**:
```
PASS  tests/errors.test.js
  Error Handling
    ✓ should handle 404 errors (32ms)
    ✓ should handle authentication errors (28ms)
    ✓ should handle validation errors (25ms)
    ✓ should handle server errors (19ms)

Tests:       4 passed, 4 total
```

---

## 🧪 Full Test Execution

### Step 1: Prepare Environment

```bash
# Ensure .env is configured
cat .env

# Expected output should show:
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=user_management
# DB_USER=root
# DB_PASSWORD=root
# JWT_SECRET=<your-secret-key>
```

### Step 2: Verify Database Setup

```bash
# Check database exists
mysql -u root -p -e "SHOW DATABASES;" | grep user_management

# Check tables exist
mysql -u root -p -e "USE user_management; SHOW TABLES;"

# Expected output:
# AuditLogs
# Departments
# LoginLinks
# Permissions
# Roles
# RolePermissions
# Users
# UserRoles
# Organizations
```

### Step 3: Run Full Test Suite

```bash
# Run all tests with coverage
npm test
```

**Full output will show**:
```
 PASS  tests/health.test.js
 PASS  tests/errors.test.js

Test Suites: 2 passed, 2 total
Tests:       7 passed, 7 total
Snapshots:   0 total
Time:        2.543s
Coverage summary:
├─ Statements   : XX.XX% (XXX/XXX)
├─ Branches     : XX.XX% (XX/XX)
├─ Functions    : XX.XX% (XX/XX)
└─ Lines        : XX.XX% (XXX/XXX)
```

---

## 📈 Coverage Report

### Generate Coverage Report
```bash
npm test
```

This creates coverage files in `coverage/` directory:
- `lcov.info` - LCOV coverage format
- `coverage-final.json` - JSON format
- `lcov-report/` - HTML report

### View Coverage Report

**Open in Browser**:
```bash
# macOS
open coverage/lcov-report/index.html

# Linux
xdg-open coverage/lcov-report/index.html

# Windows
start coverage/lcov-report/index.html
```

**View in Terminal**:
```bash
# Show coverage summary
npm test

# Navigate coverage files
cat coverage/lcov.info
```

---

## 🔄 Watch Mode Testing

### Run Tests in Watch Mode
```bash
npm run test:watch
```

**Features**:
- Tests re-run automatically when files change
- Great for development
- Shows test results after each change
- Press `q` to exit

**Usage**:
```bash
npm run test:watch

# In editor:
# 1. Make code changes
# 2. Save file
# 3. Tests run automatically
# 4. Results shown in terminal
# 5. Repeat

# Exit with: q
```

---

## 🎯 Manual API Testing

### 1. Start Server
```bash
npm run dev
```

In another terminal:

### 2. Health Check
```bash
curl http://localhost:3000/health
```

**Expected response**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-XX..."
}
```

### 3. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@system.local",
    "password": "Admin@123456"
  }'
```

**Expected response**:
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
      "lastName": "User"
    }
  }
}
```

### 4. Test Protected Endpoint
```bash
TOKEN="<accessToken from login>"

curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Test Error Handling
```bash
# Invalid token
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer invalid_token"

# Expected: 401 Unauthorized

# Missing endpoint
curl -X GET http://localhost:3000/api/nonexistent

# Expected: 404 Not Found
```

---

## 🐛 Debugging Tests

### Run Tests with Detailed Output
```bash
npm test -- --verbose
```

### Run Specific Test with Debugging
```bash
# Run one test with console logs
npm test -- tests/health.test.js --verbose

# View detailed error messages
npm test -- --no-coverage
```

### Check Test Configuration
```bash
# View Jest config
cat jest.config.js

# Output shows:
# - Test environment (node)
# - Test patterns
# - Coverage settings
# - Setup files
```

---

## 📝 Test Scenarios

### Scenario 1: Successful Authentication Flow
```
1. Login with admin credentials
   - Receive JWT tokens
   - Tokens are valid
   - Can use token for requests

2. Use token for API requests
   - GET /api/users succeeds
   - GET /api/roles succeeds
   - GET /api/permissions succeeds

3. Logout
   - Token becomes invalid
   - Next request denied
```

### Scenario 2: Error Handling
```
1. Test invalid credentials
   - Login fails
   - 401 Unauthorized returned
   - Error message shown

2. Test missing token
   - Request fails
   - 401 Unauthorized returned

3. Test invalid token
   - Request fails
   - 401 Unauthorized returned

4. Test expired token
   - Use refresh token to get new token
   - Old token rejected
   - New token works
```

### Scenario 3: Permission Validation
```
1. Login as user without permissions
   - Cannot delete users
   - Cannot create roles
   - Cannot modify permissions

2. Login as admin
   - Can create users
   - Can create roles
   - Can assign permissions

3. Verify role-based access
   - User role denied admin actions
   - Admin role allowed admin actions
```

---

## ✅ Test Execution Checklist

Before running tests:

- [ ] Node.js installed (`node -v`)
- [ ] npm installed (`npm -v`)
- [ ] MySQL running (`mysql -u root -p`)
- [ ] Database created (`user_management`)
- [ ] Dependencies installed (`npm install`)
- [ ] Migrations run (`npx sequelize-cli db:migrate`)
- [ ] Data seeded (`npx sequelize-cli db:seed:all`)
- [ ] .env file configured with DB credentials
- [ ] JWT_SECRET set in .env
- [ ] No other service running on port 3000

---

## 📊 Test Results Interpretation

### Passing Tests
```
✓ test name (45ms)
```
- Test executed successfully
- All assertions passed
- Number in parentheses is execution time

### Failing Tests
```
✕ test name
  Error: Expected value but got different value
```
- Test failed
- Check error message for details
- Review code causing failure

### Test Summary
```
Test Suites: 2 passed, 2 total
Tests:       7 passed, 7 total
Coverage:    85% statements, 90% branches, 88% functions, 86% lines
```

| Metric | Meaning |
|--------|---------|
| **Statements** | % of all statements executed |
| **Branches** | % of if/else branches taken |
| **Functions** | % of functions called |
| **Lines** | % of code lines executed |

---

## 🔧 Troubleshooting Tests

### Issue: "Cannot find module 'express'"
```bash
npm install
npm test
```

### Issue: "ECONNREFUSED 127.0.0.1:3306"
```bash
# Ensure MySQL is running
mysql -u root -p

# Check .env database credentials
cat .env | grep DB_
```

### Issue: "TypeError: app is not defined"
```bash
# Ensure migrations are run
npx sequelize-cli db:migrate

# Check database exists
mysql -u root -p -e "USE user_management; SELECT COUNT(*) FROM Users;"
```

### Issue: Tests pass locally but fail in CI/CD
```bash
# Check NODE_ENV
echo $NODE_ENV

# Set for tests
NODE_ENV=test npm test
```

### Issue: Coverage reports not generated
```bash
# Clear old coverage
rm -rf coverage/

# Run tests again
npm test

# Check coverage directory created
ls -la coverage/
```

---

## 🚀 Continuous Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: user_management
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run migrations
        run: npx sequelize-cli db:migrate
      
      - name: Seed database
        run: npx sequelize-cli db:seed:all
      
      - name: Run tests
        run: npm test
      
      - name: Upload coverage
        uses: codecov/codecov-action@v2
        with:
          files: ./coverage/lcov.info
```

---

## 📞 Test Support

### Finding Test Issues

1. **Check Jest configuration**: `jest.config.js`
2. **Review test files**: `tests/`
3. **Check error messages**: Run with `--verbose`
4. **View logs**: Check terminal output
5. **Review .env**: Ensure correct database config

### Getting Help

1. Read test output carefully
2. Check error message for file/line number
3. Review that specific code
4. Check database state
5. Review git logs for recent changes

---

## 🎉 Success Indicators

All tests passing when:
- ✅ All test files show `PASS`
- ✅ All individual tests show `✓`
- ✅ 0 failed tests reported
- ✅ Coverage report generated
- ✅ No errors in output

---

## 📚 Related Documentation

- **[STARTUP_AND_TESTS.md](./STARTUP_AND_TESTS.md)** - Setup guide
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Common commands
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Manual testing procedures
- **[jest.config.js](./jest.config.js)** - Test configuration

---

## 🎯 Next Steps

1. **Run all tests**: `npm test`
2. **View coverage**: `open coverage/lcov-report/index.html`
3. **Start development**: `npm run dev`
4. **Read API docs**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
5. **Test endpoints**: Import postman_collection.json

---

**Happy testing! ✨**
