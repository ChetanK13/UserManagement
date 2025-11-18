# API Documentation - Auth & User Management Service

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints (except `/auth/login-link`, `/auth/login`, `/auth/verify-link`, and `/auth/password/reset`) require JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

---

## Authentication Endpoints

### 1. Generate Login Link
**POST** `/auth/login-link`

Generate a secure login link for a user (first-time setup or password reset).

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login link generated successfully",
  "data": {
    "token": "hex_token_string",
    "expiresAt": "2025-11-18T12:00:00Z"
  }
}
```

---

### 2. Verify Login Link
**POST** `/auth/verify-link`

Verify that a login link is valid and hasn't expired.

**Request Body:**
```json
{
  "token": "hex_token_string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login link verified successfully",
  "data": {
    "userId": "uuid"
  }
}
```

---

### 3. Login User
**POST** `/auth/login`

Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

**Error Responses:**
- 401: Invalid credentials
- 403: Account not active / temporarily locked

---

### 4. Logout User
**POST** `/auth/logout`

Logout the authenticated user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### 5. Reset Password Request
**POST** `/auth/password/reset`

Request password reset. Sends reset link to user email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "If email exists, password reset link has been sent"
}
```

---

### 6. Update Password
**POST** `/auth/password/update`

Update password for authenticated user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "oldPassword": "CurrentPassword123!",
  "newPassword": "NewPassword456!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

---

### 7. Set Password (First Time)
**POST** `/auth/password/set`

Set initial password for new user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "userId": "uuid",
  "password": "NewPassword456!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password set successfully"
}
```

---

## User Endpoints

### 1. Create User
**POST** `/users`

Create a new user account.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "departmentId": "uuid",
  "roles": ["role_uuid_1", "role_uuid_2"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "uuid",
    "email": "newuser@example.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "status": "inactive",
    "departmentId": "uuid",
    "createdAt": "2025-11-17T10:00:00Z"
  }
}
```

---

### 2. Get All Users
**GET** `/users`

Retrieve list of users with filtering and pagination.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `status` (optional): "active" | "inactive" | "suspended"
- `departmentId` (optional): UUID
- `search` (optional): Search by email, firstName, lastName
- `page` (optional): Default 1
- `limit` (optional): Default 10

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "status": "active",
      "lastLoginAt": "2025-11-17T10:00:00Z",
      "Roles": [
        {
          "id": "uuid",
          "name": "Administrator"
        }
      ]
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

---

### 3. Get User Details
**GET** `/users/:id`

Retrieve specific user details.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "status": "active",
    "departmentId": "uuid",
    "lastLoginAt": "2025-11-17T10:00:00Z",
    "mfaEnabled": false,
    "Roles": [
      {
        "id": "uuid",
        "name": "Administrator",
        "description": "Administrative access"
      }
    ],
    "Department": {
      "id": "uuid",
      "name": "Engineering"
    }
  }
}
```

---

### 4. Update User
**PUT** `/users/:id`

Update user information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@example.com",
  "departmentId": "uuid",
  "status": "active",
  "roles": ["role_uuid_1"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": { ... }
}
```

---

### 5. Delete User
**DELETE** `/users/:id`

Soft delete user (account remains but is marked as deleted).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## Role Endpoints

### 1. Create Role
**POST** `/roles`

Create a new role.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Content Manager",
  "description": "Manages content",
  "level": 2,
  "permissions": ["permission_uuid_1", "permission_uuid_2"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Role created successfully",
  "data": {
    "id": "uuid",
    "name": "Content Manager",
    "description": "Manages content",
    "level": 2,
    "isSystemRole": false
  }
}
```

---

### 2. Get All Roles
**GET** `/roles`

Retrieve list of roles.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `search` (optional): Search by name or description
- `page` (optional): Default 1
- `limit` (optional): Default 10

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Administrator",
      "description": "Full system access",
      "level": 0,
      "isSystemRole": true,
      "Permissions": [
        {
          "id": "uuid",
          "name": "Create User",
          "resource": "user",
          "action": "create"
        }
      ]
    }
  ],
  "pagination": { ... }
}
```

---

### 3. Get Role Details
**GET** `/roles/:id`

Retrieve specific role details.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

---

### 4. Update Role
**PUT** `/roles/:id`

Update role information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Updated Role Name",
  "description": "Updated description",
  "level": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Role updated successfully",
  "data": { ... }
}
```

---

### 5. Delete Role
**DELETE** `/roles/:id`

Delete a role (cannot delete system roles).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Role deleted successfully"
}
```

---

### 6. Assign Permissions to Role
**POST** `/roles/:id/permissions`

Assign multiple permissions to a role.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "permissions": ["permission_uuid_1", "permission_uuid_2", "permission_uuid_3"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Permissions assigned successfully"
}
```

---

## Permission Endpoints

### 1. Get All Permissions
**GET** `/permissions`

Retrieve list of all permissions.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `category` (optional): "user_management" | "role_management" | "department_management" | "knowledge_base" | "system_settings"
- `resource` (optional): Filter by resource
- `search` (optional): Search by name or description
- `page` (optional): Default 1
- `limit` (optional): Default 20

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Create User",
      "resource": "user",
      "action": "create",
      "category": "user_management",
      "description": "Create new user"
    }
  ],
  "grouped": {
    "user_management": [ ... ],
    "role_management": [ ... ]
  },
  "pagination": { ... }
}
```

---

### 2. Get Permissions by Category
**GET** `/permissions/category/:category`

Get all permissions in a specific category.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": [ ... ]
}
```

---

### 3. Seed Default Permissions
**POST** `/permissions/seed`

Seed default permissions into database (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Default permissions seeded successfully"
}
```

---

## Department Endpoints

### 1. Create Department
**POST** `/departments`

Create a new department.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Engineering",
  "description": "Engineering department",
  "parentDepartmentId": null,
  "departmentAdminId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Department created successfully",
  "data": {
    "id": "uuid",
    "name": "Engineering",
    "description": "Engineering department",
    "level": 0,
    "parentDepartmentId": null
  }
}
```

---

### 2. Get All Departments
**GET** `/departments`

Retrieve list of departments.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `parentDepartmentId` (optional): UUID of parent department
- `search` (optional): Search by name
- `page` (optional): Default 1
- `limit` (optional): Default 10

**Response:**
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": { ... }
}
```

---

### 3. Get Department Details
**GET** `/departments/:id`

Retrieve specific department details.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

---

### 4. Update Department
**PUT** `/departments/:id`

Update department information.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "departmentAdminId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Department updated successfully",
  "data": { ... }
}
```

---

### 5. Delete Department
**DELETE** `/departments/:id`

Delete a department (must be empty of users and child departments).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Department deleted successfully"
}
```

---

## Audit Endpoints

### 1. Get Audit Logs
**GET** `/audit/logs`

Retrieve audit logs.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `userId` (optional): UUID
- `action` (optional): Action name
- `resource` (optional): Resource name
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `page` (optional): Default 1
- `limit` (optional): Default 20

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "action": "CREATE",
      "resource": "user",
      "resourceId": "uuid",
      "changes": { ... },
      "ipAddress": "192.168.1.1",
      "createdAt": "2025-11-17T10:00:00Z",
      "User": {
        "id": "uuid",
        "firstName": "Admin",
        "lastName": "User",
        "email": "admin@example.com"
      }
    }
  ],
  "pagination": { ... }
}
```

---

### 2. Get Audit Logs by Resource
**GET** `/audit/resource/:resourceId`

Get all audit logs for a specific resource.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": [ ... ]
}
```

---

### 3. Export Audit Logs
**GET** `/audit/export`

Export audit logs in JSON or CSV format.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `userId` (optional): UUID
- `action` (optional): Action name
- `resource` (optional): Resource name
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `format` (optional): "json" (default) | "csv"

**Response:**
- JSON format: Returns JSON array
- CSV format: Returns CSV file download

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [] // Optional detailed errors
}
```

### Common Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized (authentication failed)
- `403`: Forbidden (permission denied / account locked)
- `404`: Not Found
- `500`: Internal Server Error

---

## Password Policy

Default requirements:
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (!@#$%^&*)

---

## Account Security

- **Login Attempts**: Maximum 5 failed attempts before 30-minute lockout
- **Session Timeout**: Configurable idle timeout and absolute timeout
- **Password History**: System prevents reuse of last 5 passwords
- **MFA**: Optional email/app-based MFA support

---

## Rate Limiting

(Optional configuration)
- Login attempts: 5 per 15 minutes
- API calls: 100 per minute per user
