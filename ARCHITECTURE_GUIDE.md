# Visual Architecture & Workflow Guide

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  (Browser, Mobile App, External Services, Postman, curl, etc)    │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ HTTPS/REST API
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                    NGINX REVERSE PROXY                           │
│  (Rate Limiting, SSL/TLS, Load Balancing, Caching)              │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ HTTP (Internal)
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                  EXPRESS.JS APPLICATION                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Middleware Stack                                        │   │
│  │ ├─ Logger (request tracking)                           │   │
│  │ ├─ Parser (JSON/form data)                             │   │
│  │ ├─ Authentication (JWT verification)                   │   │
│  │ └─ Error Handler (centralized errors)                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                         ↓                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Route Handlers (6 route files)                          │   │
│  │ ├─ /api/auth        (Authentication)                   │   │
│  │ ├─ /api/users       (User management)                  │   │
│  │ ├─ /api/roles       (Role management)                  │   │
│  │ ├─ /api/permissions (Permission management)            │   │
│  │ ├─ /api/departments (Department management)            │   │
│  │ └─ /api/audit       (Audit logging)                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                         ↓                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Controllers (6 controllers)                             │   │
│  │ Request validation & delegation                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                         ↓                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Services Layer (6 services)                             │   │
│  │ ├─ UserService       (User business logic)             │   │
│  │ ├─ RoleService       (Role business logic)             │   │
│  │ ├─ AuthService       (Authentication logic)            │   │
│  │ ├─ PermissionService (Permission logic)                │   │
│  │ ├─ DepartmentService (Department logic)                │   │
│  │ └─ AuditService      (Audit logging logic)             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                         ↓                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Utilities (5 utilities)                                 │   │
│  │ ├─ JWT (token generation)                              │   │
│  │ ├─ Password (hashing & validation)                     │   │
│  │ ├─ Token (random token generation)                     │   │
│  │ ├─ Validation (express-validator rules)                │   │
│  │ └─ Audit (audit logging helper)                        │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────┬────────────────────────────────────────────────┘
                 │
                 │ SQL Queries (Sequelize ORM)
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                    SEQUELIZE ORM LAYER                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Connection Pooling (min: 2, max: 20 connections)       │   │
│  │ Query Optimization & Eager Loading                      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                         ↓                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Models (8 models)                                       │   │
│  │ ├─ User          (with roles, departments)             │   │
│  │ ├─ Role          (with hierarchy, permissions)         │   │
│  │ ├─ Permission    (categorized)                         │   │
│  │ ├─ Department    (hierarchical, max 5 levels)          │   │
│  │ ├─ LoginLink     (for secure login tokens)             │   │
│  │ ├─ AuditLog      (activity tracking)                   │   │
│  │ ├─ UserRole      (junction table)                      │   │
│  │ └─ RolePermission (junction table)                     │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────┬────────────────────────────────────────────────┘
                 │
                 │ SQL
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                  POSTGRESQL DATABASE                             │
│  ├─ 8 Tables (users, roles, permissions, departments, etc)      │
│  ├─ 30+ Indexes (performance optimization)                      │
│  ├─ Cascading Deletes (referential integrity)                   │
│  ├─ Unique Constraints (data validation)                        │
│  └─ Foreign Key Relationships (data consistency)                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Authentication Flow

```
┌─ NO ACCOUNT SCENARIO
│
├─ Client generates login link request
│  POST /api/auth/login-link
│  {"email": "user@example.com"}
│       ↓
│  ✓ Verify email exists
│  ✓ Generate 24-hour secure token
│  ✓ Save to LoginLink table
│       ↓
│  Return secure token to email/SMS
│
├─ Client verifies token
│  POST /api/auth/verify-link
│  {"token": "..."}
│       ↓
│  ✓ Validate token not expired
│  ✓ Mark as used
│       ↓
│  Return success confirmation
│
└─ Client can now login normally
   OR can set password via token


┌─ WITH PASSWORD SCENARIO
│
└─ Client sends credentials
   POST /api/auth/login
   {"email": "user@example.com", "password": "Password@123"}
        ↓
   ✓ Find user by email
   ✓ Verify password (bcrypt comparison)
   ✓ Check account not locked
   ✓ Reset login attempts
   ✓ Generate JWT tokens
        ↓
   Return:
   - accessToken (1 hour expiry)
   - refreshToken (7 day expiry)
   - User info
```

---

## 👥 RBAC Hierarchy

```
Super Admin (Level 0)
    │
    ├─ Can manage: Everything
    ├─ Cannot be deleted
    └─ System role (locked)
         ↓
    Admin (Level 1)
    │
    ├─ Can manage: Users, Roles, Departments
    ├─ Cannot manage: Super Admin
    └─ Can be customized
         ↓
    Manager (Level 2)
    │
    ├─ Can manage: Users, Departments
    ├─ Read-only: Roles
    └─ Can be customized
         ↓
    User (Level 3)
    │
    ├─ Can view: Own profile, Own department
    ├─ Can update: Own password
    └─ Can be customized

Permissions Flow:
┌─ Each role has multiple permissions
├─ Each permission has:
│   ├─ Resource (user, role, department, etc)
│   ├─ Action (create, read, update, delete)
│   └─ Category (5 types)
└─ User inherits all permissions of assigned roles
```

---

## 🏢 Department Hierarchy

```
Organization
│
├─ Department A (Level 1)
│  ├─ Sub-Dept A1 (Level 2)
│  │  ├─ Sub-Dept A1a (Level 3)
│  │  │  └─ Sub-Dept A1a-i (Level 4)
│  │  │     └─ Sub-Dept A1a-i-α (Level 5) [MAX]
│  │  └─ Sub-Dept A1b (Level 3)
│  └─ Sub-Dept A2 (Level 2)
│
├─ Department B (Level 1)
│  └─ Sub-Dept B1 (Level 2)
│
└─ Department C (Level 1)

Features:
✓ Max 5 levels deep
✓ Each user assigned to one department
✓ Department admin per department
✓ Hierarchy validation (prevent orphaning)
✓ Soft delete support
```

---

## 📊 Data Relationships

```
Users ──────────────┐
  │                 │
  │         ┌───────┴─── UserRoles ─────┐
  │         │                           │
  │         ↓                           ↓
  │     (Many)                      (Many)
  │         │                           │
  │         │                    Roles ─┴──────┐
  │         │                     │             │
  │         │              ┌──────┴──── RolePermissions
  │         │              │                   │
  │         │         (Many)                   ↓
  │         │              │             (Many)
  │         │              │                   │
  │         └──────────────┴─────────────→ Permissions
  │
  │
  ├─→ Departments (1:1)
  │
  ├─→ LoginLinks (1:Many, CASCADE delete)
  │
  └─→ AuditLogs (1:Many)

Key Constraints:
✓ Unique (email)
✓ Unique (user_id, role_id) in UserRoles
✓ Unique (role_id, permission_id) in RolePermissions
✓ Foreign keys with CASCADE/SET NULL
✓ Indexes on frequently queried fields
```

---

## 📝 Request/Response Flow

```
┌─ CLIENT REQUEST
│
│  GET /api/users?page=1&limit=10
│  Authorization: Bearer eyJhbGc...
│  Content-Type: application/json
│
└─┬─ EXPRESS MIDDLEWARE
  │
  ├─ RequestLogger
  │  ├─ Log start time
  │  ├─ Log method/URL
  │  └─ Continue to next middleware
  │
  ├─ JSON Parser
  │  ├─ Parse body (if present)
  │  └─ Continue to next middleware
  │
  ├─ Authentication Middleware
  │  ├─ Extract token from Authorization header
  │  ├─ Verify token signature
  │  ├─ Decode token
  │  ├─ Attach user to request
  │  └─ Continue to route handler
  │
  └─┬─ ROUTE HANDLER
    │
    └─┬─ VALIDATION
      │
      ├─ Validate query parameters
      ├─ Check pagination limits
      └─ Continue if valid, else return 400 error
      │
      └─┬─ CONTROLLER
        │
        └─┬─ SERVICE LAYER
          │
          ├─ Query Users with filters
          ├─ Apply pagination (skip, limit)
          ├─ Eager load relationships
          └─ Return formatted response
          │
          └─┬─ AUDIT LOGGING
            │
            ├─ Log action: "LIST_USERS"
            ├─ Log resource: "user"
            ├─ Log IP address
            └─ Save to AuditLog table
            │
            └─┬─ RESPONSE
              │
              ├─ Format response JSON
              ├─ Set status code 200
              ├─ Set response headers
              └─ Send to client

┌─ SUCCESS RESPONSE
│
│  200 OK
│  Content-Type: application/json
│  {
│    "success": true,
│    "data": {
│      "users": [...],
│      "pagination": {
│        "page": 1,
│        "limit": 10,
│        "total": 45
│      }
│    }
│  }
│
└─ RequestLogger logs response status & duration

┌─ ERROR RESPONSE (on validation failure)
│
│  400 Bad Request
│  Content-Type: application/json
│  {
│    "success": false,
│    "error": "Validation failed",
│    "errors": [
│      {
│        "field": "page",
│        "message": "Page must be a positive integer"
│      }
│    ]
│  }
│
└─ Error is caught, logged, and formatted
```

---

## 🔐 Security Layers

```
┌─ INPUT VALIDATION LAYER
│  ├─ express-validator rules
│  ├─ Length checks
│  ├─ Format validation
│  ├─ Enum validation
│  └─ Type checking
│
├─ AUTHENTICATION LAYER
│  ├─ JWT token verification
│  ├─ Token expiry checking
│  ├─ Secret key validation
│  └─ User identification
│
├─ DATABASE LAYER
│  ├─ Parameterized queries (Sequelize)
│  ├─ SQL injection prevention
│  ├─ Unique constraints
│  └─ Foreign key constraints
│
├─ PASSWORD LAYER
│  ├─ Bcrypt hashing (12 rounds)
│  ├─ Password complexity validation
│  ├─ Password history tracking
│  └─ Account lockout mechanism
│
├─ ERROR HANDLING LAYER
│  ├─ Sanitized error messages
│  ├─ Stack traces (dev only)
│  ├─ Logging of all errors
│  └─ Consistent error format
│
└─ AUDIT LAYER
   ├─ Activity logging
   ├─ Change tracking
   ├─ IP address logging
   └─ Export for compliance
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    INTERNET (HTTPS)                     │
│                      :443                               │
└────────────┬────────────────────────────────────────────┘
             │
             ↓
┌─────────────────────────────────────────────────────────┐
│            NGINX REVERSE PROXY                          │
│  ├─ SSL/TLS termination                                │
│  ├─ Rate limiting                                       │
│  ├─ Load balancing (multiple app instances)            │
│  ├─ Caching layer                                       │
│  └─ Security headers                                    │
│            :3000 (internal)                             │
└────────────┬────────────────────────────────────────────┘
             │
      ┌──────┴──────┐
      │             │
      ↓             ↓
  ┌────────┐   ┌────────┐
  │ APP 1  │   │ APP 2  │  (Horizontal scaling)
  └──┬─────┘   └─────┬──┘
     │               │
     └───────┬───────┘
             │
             ↓
    ┌─────────────────┐
    │ PostgreSQL      │ (Primary)
    │ :5432           │
    └────────┬────────┘
             │
      ┌──────┴────────┐
      │               │
      ↓               ↓
  ┌─────────┐   ┌──────────┐
  │ Replica │   │ Backup   │ (Optional)
  └─────────┘   └──────────┘

Optional Components:
  Redis (Caching)     → Port 6379
  Prometheus (Monitoring) → Port 9090
  Grafana (Dashboards)    → Port 3001
  ELK Stack (Logging)     → Ports 9200/5601
```

---

## 📈 Request Volume Handling

```
Light Traffic (< 100 req/sec):
  ├─ Single API instance
  ├─ Shared database connection pool
  └─ Standard PostgreSQL

Medium Traffic (100-1000 req/sec):
  ├─ 2-3 API instances behind load balancer
  ├─ Increased connection pool (10-20)
  ├─ Query caching with Redis
  └─ Database read replicas

High Traffic (> 1000 req/sec):
  ├─ 5-10+ API instances (horizontal scaling)
  ├─ Connection pooling with PgBouncer
  ├─ Redis caching layer
  ├─ Database read replicas
  ├─ CDN for static content
  └─ Monitoring & alerting
```

---

## 🔄 Continuous Integration/Deployment

```
┌─ GIT PUSH
│
├─ GitHub/GitLab
│  └─ Webhook trigger
│
├─ CI Pipeline (GitHub Actions/GitLab CI)
│  ├─ Checkout code
│  ├─ Install dependencies
│  ├─ Run linter (eslint)
│  ├─ Run tests (jest)
│  ├─ Build Docker image
│  └─ Push to registry
│
├─ Deploy to Staging
│  ├─ Pull image from registry
│  ├─ Run migrations
│  ├─ Run smoke tests
│  └─ Health checks
│
└─ Manual Deploy to Production
   ├─ Code review approval
   ├─ Pull image from registry
   ├─ Run migrations
   ├─ Run smoke tests
   ├─ Switch traffic
   └─ Monitor
```

---

## 📊 Database Backup Strategy

```
Backup Schedule:
  ├─ Hourly: Incremental backup
  ├─ Daily: Full backup
  ├─ Weekly: Full backup to archive
  └─ Monthly: Full backup to cold storage

Backup Destinations:
  ├─ Local storage (1 day)
  ├─ Secondary storage (7 days)
  ├─ Cloud storage S3 (30 days)
  └─ Archive (1 year+)

Recovery Time Objectives (RTO):
  ├─ Full database: < 30 minutes
  ├─ Point-in-time: < 5 minutes
  └─ Table-level: < 10 minutes
```

---

## 🎓 Learning Paths

```
Beginner Path (4 hours):
  ├─ Read: README.md
  ├─ Read: QUICK_REFERENCE.md
  ├─ Run: npm run dev
  ├─ Test: Login endpoint
  └─ Explore: Postman collection

Developer Path (8 hours):
  ├─ Complete Beginner path
  ├─ Read: API_DOCUMENTATION.md
  ├─ Review: src/models/
  ├─ Review: src/services/
  ├─ Read: TESTING_GUIDE.md
  └─ Run: Test scenarios

DevOps Path (6 hours):
  ├─ Read: DEPLOYMENT_GUIDE.md
  ├─ Configure: .env.production
  ├─ Setup: Docker locally
  ├─ Review: docker-compose.yml
  └─ Plan: Scaling strategy

Architect Path (12 hours):
  ├─ Complete Developer path
  ├─ Read: PROJECT_SUMMARY.md
  ├─ Read: MIGRATION_GUIDE.md
  ├─ Design: Custom roles/permissions
  ├─ Plan: Department structure
  └─ Propose: Feature enhancements
```

---

## ✨ Quick Stats

```
Code Organization:
  ├─ 45+ JavaScript files
  ├─ 3,000+ lines of app code
  ├─ 5,000+ lines of documentation
  └─ 100% organized by concern

API Endpoints:
  ├─ 30+ endpoints across 6 route files
  ├─ 6 controllers
  ├─ 6 services
  ├─ 8 data models
  └─ 30+ validation rules

Database:
  ├─ 8 tables
  ├─ 8 migrations
  ├─ 4 seeders
  ├─ 30+ indexes
  └─ Full referential integrity

Documentation:
  ├─ 10 guide files
  ├─ 100+ KB of content
  ├─ 7 test scenarios
  └─ 1 Postman collection

Testing:
  ├─ Unit test ready (Jest configured)
  ├─ 25+ Postman requests
  ├─ 7 test scenarios documented
  └─ Health check endpoint

Deployment:
  ├─ Docker container
  ├─ docker-compose setup
  ├─ Nginx configuration
  ├─ Backup procedures
  └─ Monitoring setup
```

---

**Visual guides updated: January 2024**
**For more details, see the comprehensive documentation files!**
