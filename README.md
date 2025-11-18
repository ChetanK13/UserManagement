# Auth & User Management Service

A **production-grade microservice** for authentication, user lifecycle management, role-based access control (RBAC), permissions, departments, and audit logging.

> Built with **Express.js** and **Sequelize ORM** for PostgreSQL

## 🎯 Features

### User Management
- ✅ User CRUD operations with soft deletes
- ✅ User profile management (name, email, department, roles)
- ✅ User status management (active, inactive, suspended)
- ✅ Bulk user import (CSV/Excel ready)
- ✅ Advanced search & filtering
- ✅ Login history tracking

### Authentication System
- ✅ Secure login links for first-time setup & password reset
- ✅ JWT-based authentication (access + refresh tokens)
- ✅ Password complexity policies with validation
- ✅ Password history tracking (prevent reuse of last 5 passwords)
- ✅ Account lockout after failed attempts (5 attempts = 30 min lockout)
- ✅ Session timeout (configurable idle & absolute timeout)
- ✅ MFA support (email/app-based) - optional

### Role-Based Access Control
- ✅ Custom role creation with hierarchies
- ✅ Role assignment (multiple roles per user)
- ✅ System roles (cannot delete)
- ✅ Role cloning capability
- ✅ Parent-child role relationships

### Permission Management
- ✅ Action-level permissions per resource
- ✅ 5 permission categories:
  - User Management
  - Role Management
  - Department Management
  - Knowledge Base
  - System Settings
- ✅ Permission assignment to roles
- ✅ Permission inheritance

### Department Management
- ✅ Hierarchical departments (max 5 levels)
- ✅ User assignment to departments
- ✅ Department admin assignment
- ✅ Inter-department access rules

### Audit & Compliance
- ✅ Comprehensive activity logging
- ✅ Change history tracking
- ✅ Login attempt logging
- ✅ Export logs (JSON/CSV)
- ✅ Timestamped audit entries with IP & user agent

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16+
- **PostgreSQL** v12+
- **npm** or **yarn**

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Configure database in .env
# Edit DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# 4. Create database
createdb user_management

# 5. Run migrations
npm run db:migrate

# 6. Seed initial data
npm run db:seed
```

### Running

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Server starts on: `http://localhost:3000`

---

## 📚 Documentation

| Guide | Purpose |
|-------|---------|
| **[Quick Reference](./QUICK_REFERENCE.md)** | Essential commands, endpoints, troubleshooting |
| **[Setup Guide](./SETUP_GUIDE.md)** | Installation, configuration, initial setup |
| **[API Documentation](./API_DOCUMENTATION.md)** | Complete API reference with request/response examples |
| **[Testing Guide](./TESTING_GUIDE.md)** | Testing procedures, scenarios, automated tests |
| **[Deployment Guide](./DEPLOYMENT_GUIDE.md)** | Docker, production deployment, monitoring, scaling |
| **[Project Summary](./PROJECT_SUMMARY.md)** | Technical overview, statistics, architecture |
| **[Postman Collection](./postman_collection.json)** | Ready-to-use API testing collection |

---

## 🏗️ Project Structure

```
src/
├── config/              # Database configuration
├── controllers/         # Request handlers
├── middleware/          # Authentication, validation, error handling
├── migrations/          # Database schema migrations
├── models/             # Sequelize ORM models
├── routes/             # API endpoint definitions
├── seeders/            # Initial data seeding
├── services/           # Business logic layer
└── utils/              # Helper functions (JWT, password, token)

├── API_DOCUMENTATION.md # API reference
├── SETUP_GUIDE.md      # Installation guide
├── README.md           # This file
├── package.json        # Dependencies
└── server.js           # Express app entry point
```

---

## 🔐 Security Features

### Password Security
- **Bcrypt hashing** with 12 rounds
- **Configurable complexity rules:**
  - Minimum 8 characters
  - Uppercase & lowercase letters
  - Numbers & special characters
- **Password history** prevents reuse
- **Account lockout** after 5 failed attempts

### Authentication
- **JWT tokens** with configurable expiry
- **Refresh token rotation**
- **Secure, httpOnly cookies**
- **CORS protection**

### Database
- **SQL injection prevention** (Sequelize parameterized queries)
- **Database indexes** on frequently queried fields
- **Foreign key constraints** with cascading
- **Connection pooling**

### Audit & Compliance
- **Activity logging** for all operations
- **Change tracking** for users/roles
- **IP address logging**
- **User agent tracking**
- **Export capabilities** for compliance

---

## 📊 API Overview

### Authentication
```bash
POST   /api/auth/login-link        # Generate login link
POST   /api/auth/verify-link       # Verify login link
POST   /api/auth/login             # Login with credentials
POST   /api/auth/logout            # Logout
POST   /api/auth/password/reset    # Request password reset
POST   /api/auth/password/update   # Update password
```

### Users
```bash
POST   /api/users                  # Create user
GET    /api/users                  # List users (with filters)
GET    /api/users/:id              # Get user details
PUT    /api/users/:id              # Update user
DELETE /api/users/:id              # Delete user
POST   /api/users/:id/set-password # Set password
```

### Roles
```bash
POST   /api/roles                  # Create role
GET    /api/roles                  # List roles
GET    /api/roles/:id              # Get role details
PUT    /api/roles/:id              # Update role
DELETE /api/roles/:id              # Delete role
POST   /api/roles/:id/permissions  # Assign permissions
```

### Permissions
```bash
GET    /api/permissions            # List all permissions
GET    /api/permissions/category/:category  # By category
POST   /api/permissions/seed       # Seed defaults
```

### Departments
```bash
POST   /api/departments            # Create department
GET    /api/departments            # List departments
GET    /api/departments/:id        # Get department
PUT    /api/departments/:id        # Update department
DELETE /api/departments/:id        # Delete department
```

### Audit
```bash
GET    /api/audit/logs             # Get audit logs
GET    /api/audit/resource/:id     # Logs for resource
GET    /api/audit/export           # Export logs (JSON/CSV)
```

---

## 🔑 Initial Admin Credentials

After seeding, login with:
- **Email:** `admin@system.local`
- **Password:** `Admin@123456`

⚠️ **Change immediately after first login!**

---

## 📋 Database Schema

### Core Tables
- **Users** - User accounts with authentication data
- **Roles** - Role definitions with hierarchy support
- **Permissions** - Action-level permissions
- **Departments** - Organizational hierarchy

### Junction Tables
- **UserRoles** - User-to-role assignments
- **RolePermissions** - Role-to-permission mappings

### Audit Tables
- **AuditLogs** - Complete activity history
- **LoginLinks** - Secure login token tracking

---

## ⚙️ Configuration

Edit `.env` file:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=user_management
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_ACCESS_EXPIRY=1h
JWT_REFRESH_EXPIRY=7d

# Password Policy
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SPECIAL=true

# Email (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=app-password
EMAIL_FROM=noreply@company.com
```

---

## 🧪 Development Commands

```bash
# Run server
npm run dev

# Run tests
npm test

# Watch tests
npm run test:watch

# Lint code
npm run lint
npm run lint:fix

# Database
npm run db:migrate         # Run migrations
npm run db:migrate:undo    # Undo migration
npm run db:seed            # Run seeders
npm run db:seed:undo       # Undo seeders
```

---

## 🚢 Production Deployment

### Pre-deployment Checklist
- [ ] Change `JWT_SECRET` to strong random string (32+ chars)
- [ ] Set `NODE_ENV=production`
- [ ] Configure production database
- [ ] Set up email service credentials
- [ ] Enable HTTPS/TLS
- [ ] Configure rate limiting
- [ ] Set up monitoring & logging
- [ ] Enable database backups
- [ ] Test all endpoints
- [ ] Set up CI/CD pipeline

### Docker Support (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
CMD ["npm", "start"]
```

---

## 📈 Performance Optimization

- **Database Indexes** on email, status, department, role fields
- **Connection Pooling** (min 0, max 5 connections)
- **Query Optimization** with eager loading
- **Pagination** on all list endpoints (default 10-20 items/page)

---

## 🐛 Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
- Ensure PostgreSQL is running
- Verify DB credentials in `.env`

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
- Change `PORT` in `.env` or kill process on port 3000

### JWT Secret Missing
- Add `JWT_SECRET` (minimum 32 characters) to `.env`

---

## 📞 Support

For detailed information:
1. Read [Setup Guide](./SETUP_GUIDE.md)
2. Check [API Documentation](./API_DOCUMENTATION.md)
3. Review code comments in `src/services/`

---

## 📜 License

MIT License - feel free to use in commercial projects

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [Sequelize ORM Guide](https://sequelize.org/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
- [OWASP Security Guidelines](https://owasp.org/)

---

**Built with ❤️ for enterprise security and scalability**
