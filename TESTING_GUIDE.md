# Testing Guide - Auth & User Management Service

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Getting Started](#getting-started)
3. [Test Scenarios](#test-scenarios)
4. [Manual Testing](#manual-testing)
5. [Automated Testing](#automated-testing)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before testing, ensure you have:
- Node.js v16+ installed
- PostgreSQL running and accessible
- Postman installed (for API testing)
- `curl` or similar HTTP client available
- The service built and dependencies installed

### Installation
```bash
npm install
```

# Run migrations
npx sequelize-cli db:migrate

# Seed initial data
npx sequelize-cli db:seed:all
```

---

## Getting Started

### 1. Start the Service

```bash
# Development mode (with nodemon)
npm run dev
## Prerequisites
Before testing, ensure you have:
 MySQL 8.0 running and accessible
### 2. Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
# Create database with UTF-8
mysql -u root -p -e "CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Configure .env with MySQL credentials
cp .env.example .env
# Edit .env with your MySQL connection details
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 12345
}
```

### 3. Default Credentials

The seed data creates an admin user:
- **Email**: `admin@system.local`
- **Password**: `Admin@123456`

---

## Test Scenarios

### Scenario 1: Authentication Flow (Login with Password)

#### Step 1: Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@system.local",
    "password": "Admin@123456"
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "admin@system.local",
      "firstName": "Admin",
      "lastName": "User",
      "status": "active"
    },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc..."
    }
  }
}
```

**Save the `accessToken` for subsequent requests**

#### Step 2: Use Token for Protected Endpoint
```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 3: Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Scenario 2: Create and Manage Users

#### Step 1: Create a New User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": []
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "status": "inactive",
    "roles": []
  }
}
```

**Save the user `id` for next steps**

#### Step 2: List Users with Filters
```bash
# Get all active users
curl -X GET "http://localhost:3000/api/users?status=active&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Search by name
curl -X GET "http://localhost:3000/api/users?search=john" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 3: Get User Details
```bash
curl -X GET http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 4: Update User
```bash
curl -X PUT http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jonathan",
    "lastName": "Smith"
  }'
```

#### Step 5: Delete User
```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Scenario 3: Role and Permission Management

#### Step 1: List Available Permissions
```bash
curl -X GET http://localhost:3000/api/permissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 2: Get Permissions by Category
```bash
curl -X GET http://localhost:3000/api/permissions/category/user_management \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 3: Create a Role
```bash
curl -X POST http://localhost:3000/api/roles \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Content Manager",
    "description": "Manages content and publications",
    "level": 2,
    "permissions": ["PERMISSION_ID_1", "PERMISSION_ID_2"]
  }'
```

#### Step 4: Assign Permissions to Role
```bash
curl -X POST http://localhost:3000/api/roles/ROLE_ID/permissions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "permissions": ["PERMISSION_ID_1", "PERMISSION_ID_2", "PERMISSION_ID_3"]
  }'
```

#### Step 5: Assign Role to User
```bash
curl -X PUT http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "roles": ["ROLE_ID"]
  }'
```

---

### Scenario 4: Department Management

#### Step 1: Create Department
```bash
curl -X POST http://localhost:3000/api/departments \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering",
    "description": "Engineering department"
  }'
```

#### Step 2: Create Sub-Department
```bash
curl -X POST http://localhost:3000/api/departments \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backend Team",
    "description": "Backend development team",
    "parentDepartmentId": "PARENT_DEPT_ID"
  }'
```

#### Step 3: List Departments
```bash
curl -X GET http://localhost:3000/api/departments \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 4: Get Department Details
```bash
curl -X GET http://localhost:3000/api/departments/DEPT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Scenario 5: Password Management

#### Step 1: Set Password for New User
```bash
# First, create a new user without password
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "firstName": "New",
    "lastName": "User"
  }'

# Then set their password
curl -X POST http://localhost:3000/api/users/NEW_USER_ID/set-password \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "password": "NewPassword@123"
  }'
```

#### Step 2: Update Password (Authenticated User)
```bash
curl -X POST http://localhost:3000/api/auth/password/update \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "oldPassword": "Admin@123456",
    "newPassword": "NewAdmin@123456"
  }'
```

#### Step 3: Password Policy Test
Try creating a user with invalid passwords:

```bash
# Too short
curl -X POST http://localhost:3000/api/users/USER_ID/set-password \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"password": "Short@1"}'

# No uppercase
curl -X POST http://localhost:3000/api/users/USER_ID/set-password \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"password": "lowercase@123"}'

# No number
curl -X POST http://localhost:3000/api/users/USER_ID/set-password \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"password": "NoNumber@"}'
```

All should return validation errors.

---

### Scenario 6: Audit Logging

#### Step 1: Get Audit Logs
```bash
curl -X GET "http://localhost:3000/api/audit/logs?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 2: Get Logs for Specific Resource
```bash
curl -X GET "http://localhost:3000/api/audit/logs?resource=user&resourceId=USER_ID" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Step 3: Export Audit Logs
```bash
# Export as JSON
curl -X GET "http://localhost:3000/api/audit/export?format=json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  > audit_logs.json

# Export as CSV
curl -X GET "http://localhost:3000/api/audit/export?format=csv" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  > audit_logs.csv
```

---

### Scenario 7: Error Handling

#### Test Invalid Email
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "firstName": "John"
  }'
```

Expected: 400 Bad Request with validation errors

#### Test Missing Authorization
```bash
curl -X GET http://localhost:3000/api/users
```

Expected: 401 Unauthorized

#### Test Invalid Token
```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer invalid.token.here"
```

Expected: 401 Unauthorized

---

## Manual Testing

### Using Postman

1. **Import Collection**
   - Open Postman
   - Click "Import"
   - Choose `postman_collection.json`
   - Click "Import"

2. **Set Variables**
   - Go to "Collections" tab
   - Select the collection
   - Click "Variables" tab
   - Update `base_url` if needed (default: `http://localhost:3000`)

3. **Login and Get Token**
   - Run "Authentication" → "Login" request
   - Copy the `accessToken` from response
   - Go to collection variables
   - Paste token in `access_token` variable
   - Click "Save"

4. **Run Requests**
   - All subsequent requests will use the saved token
   - Run any request in the collection

### Using cURL

See Test Scenarios section above for complete cURL examples.

---

## Automated Testing

### Setup Jest

```bash
npm install --save-dev jest supertest
```

### Create Test File

```bash
mkdir -p tests
```

Example test file: `tests/auth.test.js`

```javascript
const request = require('supertest');
const app = require('../server');

describe('Authentication', () => {
  it('should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@system.local',
        password: 'Admin@123456'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveProperty('tokens');
    expect(response.body.data.tokens).toHaveProperty('accessToken');
  });

  it('should reject invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@system.local',
        password: 'wrongpassword'
      });

    expect(response.statusCode).toBe(401);
  });
});
```

### Run Tests

```bash
npm test
```

---

## Troubleshooting

### Service Won't Start

**Issue**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**: PostgreSQL is not running
```bash
# Start PostgreSQL (macOS with Homebrew)
brew services start postgresql

# Linux with systemd
sudo systemctl start postgresql
```

### Database Connection Issues

**Issue**: `Error: database user_management_db does not exist`

**Solution**: Create the database
```bash
createdb user_management_db
```

### Migration Errors

**Issue**: `Migrations not running successfully`

**Solution**: Reset database and re-migrate
```bash
# Drop all tables (development only!)
npx sequelize-cli db:migrate:undo:all

# Run migrations fresh
npx sequelize-cli db:migrate

# Seed data
npx sequelize-cli db:seed:all
```

### Token Expired

**Issue**: `401 Unauthorized - Token expired`

**Solution**: Get a new token by logging in again
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@system.local", "password": "Admin@123456"}'
```

### Validation Errors

**Issue**: `400 Bad Request - Validation failed`

**Solution**: Check the error message in response
```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Valid email required"
    }
  ]
}
```

---

## Performance Testing

### Load Testing with Apache Bench

```bash
# Install ab (part of apache2-utils)
sudo apt-get install apache2-utils  # Linux
brew install httpd  # macOS

# Run load test
ab -n 1000 -c 10 -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/users
```

### Load Testing with Artillery

```bash
npm install --save-dev artillery

# Create load_test.yml
cat > load_test.yml << 'EOF'
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: 'Get Users'
    flow:
      - get:
          url: '/api/users'
          headers:
            Authorization: 'Bearer YOUR_TOKEN'
EOF

# Run test
artillery run load_test.yml
```

---

## Security Testing

### SQL Injection Test

```bash
curl -X GET "http://localhost:3000/api/users?search='; DROP TABLE users; --" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Should not execute the DROP command (Sequelize parameterizes queries).

### JWT Tampering Test

```bash
# Try to use a modified token
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer eyJhbGc.modified.payload"
```

Should return 401 Unauthorized.

### XSS Test

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "<script>alert(1)</script>"
  }'
```

Retrieve the user and verify the script tag is stored safely (not executed).

---

## Test Checklist

- [ ] Service starts without errors
- [ ] Health endpoint responds
- [ ] Admin user can login with default credentials
- [ ] JWT token is returned on login
- [ ] Protected endpoints require valid token
- [ ] Protected endpoints reject invalid tokens
- [ ] User can be created with valid data
- [ ] Duplicate email is rejected
- [ ] Invalid email format is rejected
- [ ] Password policy is enforced
- [ ] User can update their information
- [ ] Audit logs are created for user actions
- [ ] Roles can be created and assigned
- [ ] Permissions are enforced
- [ ] Departments can be created hierarchically
- [ ] Maximum 5-level department hierarchy is enforced
- [ ] Account lockout works after 5 failed attempts
- [ ] Soft deletes work correctly
- [ ] Error responses are properly formatted
- [ ] CORS headers are correct (if configured)

---

## Next Steps

After successful testing:

1. **Deploy to Staging**: Test in a staging environment
2. **Load Testing**: Verify performance under load
3. **Security Audit**: Conduct security review
4. **Documentation**: Update API docs based on testing results
5. **Monitoring**: Set up logging and monitoring in production

For questions or issues, refer to API_DOCUMENTATION.md and SETUP_GUIDE.md
