# Setup & Installation Guide

## Prerequisites

- Node.js v16+ ([Download](https://nodejs.org/))
- PostgreSQL v12+ ([Download](https://www.postgresql.org/download/))
- npm or yarn package manager
- Git

## Installation Steps

### 1. Clone/Download Project

```bash
cd /home/xelpmoc/USER_MANAGEMENT
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment Configuration

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your database and application settings:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=user_management
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_ACCESS_EXPIRY=1h
JWT_REFRESH_EXPIRY=7d

# Email Service (for password reset links)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@usermanagement.com

# Password Policy
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SPECIAL=true
```

### 4. Create PostgreSQL Database

Connect to PostgreSQL:

```bash
psql -U postgres
```

Create the database:

```sql
CREATE DATABASE user_management;
\q
```

### 5. Run Database Migrations

```bash
npm run db:migrate
```

### 6. Seed Initial Data

```bash
npm run db:seed
```

This will:
- Create default system roles (Super Administrator, Administrator, Manager, User)
- Create default permissions
- Create admin account with email `admin@system.local` and password `Admin@123456`

**⚠️ Important**: Change the admin password immediately after first login!

---

## Starting the Server

### Development Mode (with auto-restart)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000`

You should see:
```
╔════════════════════════════════════════╗
║   Auth & User Management Service       ║
║   Server running on port 3000          ║
╚════════════════════════════════════════╝
```

---

## Health Check

Test the server is running:

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2025-11-17T10:00:00.000Z",
  "uptime": 12.345
}
```

---

## Initial Setup Workflow

### 1. Login as Admin

Generate login link:
```bash
curl -X POST http://localhost:3000/api/auth/login-link \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@system.local"
  }'
```

Verify the link:
```bash
curl -X POST http://localhost:3000/api/auth/verify-link \
  -H "Content-Type: application/json" \
  -d '{
    "token": "token_from_previous_response"
  }'
```

Set password:
```bash
curl -X POST http://localhost:3000/api/auth/password/set \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_id_from_verify",
    "password": "YourNewPassword123!"
  }'
```

### 2. Create First Department

```bash
curl -X POST http://localhost:3000/api/departments \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering",
    "description": "Engineering department"
  }'
```

### 3. Create Additional Roles

```bash
curl -X POST http://localhost:3000/api/roles \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Team Lead",
    "description": "Team Lead role",
    "level": 2
  }'
```

### 4. Assign Permissions to Role

First, get all permissions:
```bash
curl -X GET http://localhost:3000/api/permissions \
  -H "Authorization: Bearer <admin_token>"
```

Then assign permissions to role:
```bash
curl -X POST http://localhost:3000/api/roles/{roleId}/permissions \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "permissions": ["permission_id_1", "permission_id_2"]
  }'
```

### 5. Create Users

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "departmentId": "department_id",
    "roles": ["role_id"]
  }'
```

---

## Database Management

### View Database Schema

```bash
psql -U postgres -d user_management -c "\dt"
```

### Reset Database

Undo all migrations:
```bash
npm run db:migrate:undo:all
```

### Create New Migration

```bash
npx sequelize-cli migration:create --name migration_name
```

### Create New Seeder

```bash
npx sequelize-cli seed:create --name seeder_name
```

---

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
- Ensure PostgreSQL is running
- Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in `.env`
- Try connecting directly: `psql -U postgres`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
- Change PORT in `.env` file, or
- Kill process using port 3000:
  ```bash
  lsof -i :3000
  kill -9 <PID>
  ```

### JWT Secret Not Set

```
Cannot read property 'JWT_SECRET' of undefined
```

**Solution:**
- Add JWT_SECRET to `.env` file

### Password Validation Failed

Ensure password meets policy:
- At least 8 characters
- Contains uppercase letter
- Contains lowercase letter
- Contains number
- Contains special character (!@#$%^&*)

Example valid password: `SecurePass123!`

---

## Production Deployment Checklist

- [ ] Change `NODE_ENV` to `production`
- [ ] Use strong, unique `JWT_SECRET` (minimum 32 characters)
- [ ] Configure actual SMTP email service
- [ ] Use environment-specific database credentials
- [ ] Enable HTTPS/TLS
- [ ] Set up proper logging and monitoring
- [ ] Configure rate limiting
- [ ] Set up automated backups
- [ ] Enable audit logging
- [ ] Test all endpoints before going live
- [ ] Set up CI/CD pipeline
- [ ] Configure error tracking (Sentry, etc.)
- [ ] Set up uptime monitoring
- [ ] Change default admin credentials

---

## Development Tools

### ESLint (Code Quality)

```bash
npm run lint
npm run lint:fix
```

### Testing

```bash
npm test
npm run test:watch
```

---

## File Structure

```
src/
├── config/           # Database configuration
├── controllers/      # Request handlers
├── middleware/       # Express middleware
├── migrations/       # Database migrations
├── models/          # Sequelize models
├── routes/          # API routes
├── seeders/         # Database seeders
├── services/        # Business logic
└── utils/           # Utility functions
```

---

## API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

---

## Security Best Practices

1. **Never commit `.env` file** - Add to `.gitignore`
2. **Use strong passwords** - Minimum 8 characters with mixed case, numbers, and symbols
3. **Rotate JWT secrets regularly** - Update JWT_SECRET periodically
4. **Enable HTTPS in production** - Always use TLS/SSL
5. **Rate limit endpoints** - Prevent brute force attacks
6. **Monitor audit logs** - Review logs regularly for suspicious activity
7. **Keep dependencies updated** - Run `npm audit` and fix vulnerabilities

---

## Support & Issues

For issues or questions:
1. Check logs: `tail -f logs/app.log`
2. Review API_DOCUMENTATION.md
3. Check error messages in console
4. Verify environment configuration

---

## Next Steps

1. Start the development server: `npm run dev`
2. Test health endpoint: `curl http://localhost:3000/health`
3. Generate admin login link and set password
4. Create departments and roles
5. Invite users to the system
6. Review audit logs

---

**Happy coding! 🚀**
