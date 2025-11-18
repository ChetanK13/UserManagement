# Quick Reference Guide

## Essential Commands

### Development
```bash
npm install          # Install dependencies
npm run dev         # Start with hot reload
npm start           # Start production
npm test            # Run tests
npm run lint        # Run linter
```

### Database
```bash
npx sequelize-cli db:migrate              # Run migrations
npx sequelize-cli db:migrate:undo         # Rollback migration
npx sequelize-cli db:migrate:undo:all     # Rollback all
npx sequelize-cli db:seed:all             # Seed initial data
npx sequelize-cli db:seed:undo:all        # Remove seed data
```

### Docker
```bash
docker-compose up -d                      # Start services
docker-compose down                       # Stop services
docker-compose logs -f api                # View logs
docker-compose exec api sh                # Access container
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login-link` - Generate login link
- `POST /api/auth/verify-link` - Verify login token
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Logout
- `POST /api/auth/password/reset` - Request password reset
- `POST /api/auth/password/update` - Update password
- `POST /api/auth/password/set` - Set initial password

### Users
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/:id/set-password` - Set user password

### Roles
- `GET /api/roles` - List roles
- `POST /api/roles` - Create role
- `GET /api/roles/:id` - Get role details
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role
- `POST /api/roles/:id/permissions` - Assign permissions

### Departments
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `GET /api/departments/:id` - Get department details
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Permissions
- `GET /api/permissions` - List all permissions
- `GET /api/permissions/category/:category` - Get by category
- `POST /api/permissions/seed` - Seed default permissions

### Audit
- `GET /api/audit/logs` - Get audit logs
- `GET /api/audit/logs/resource/:resourceId` - Get resource logs
- `GET /api/audit/export` - Export logs (JSON/CSV)

---

## Default Credentials

After seeding database:
- **Email**: `admin@system.local`
- **Password**: `Admin@123456`

⚠️ Change immediately in production!

---

## Environment Variables (Key)

```env
NODE_ENV=development              # development/staging/production
PORT=3000                         # Server port
DB_HOST=localhost                 # Database host
DB_NAME=user_management_db        # Database name
DB_USER=postgres                  # Database user
DB_PASSWORD=postgres              # Database password
JWT_SECRET=your-secret-key        # JWT signing secret (min 32 chars)
JWT_EXPIRY=1h                     # Access token expiry
REFRESH_TOKEN_EXPIRY=7d           # Refresh token expiry
```

---

## Common Tasks

### Create Admin User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@company.com",
    "firstName": "Admin",
    "lastName": "User",
    "roles": ["SUPER_ADMIN_ROLE_ID"]
  }'
```

### Login and Get Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@system.local",
    "password": "Admin@123456"
  }'
```

### Export Audit Logs
```bash
curl -X GET http://localhost:3000/api/audit/export?format=csv \
  -H "Authorization: Bearer TOKEN" \
  > audit_logs.csv
```

### Reset Database (Development Only)
```bash
# Drop all data
npx sequelize-cli db:migrate:undo:all

# Recreate schema
npx sequelize-cli db:migrate

# Seed initial data
npx sequelize-cli db:seed:all
```

---

## Troubleshooting

### Port Already in Use
```bash
# Linux/Mac: Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
psql -U postgres

# Verify database exists
psql -U postgres -l

# Create if missing
createdb user_management_db
```

### JWT Token Expired
```bash
# Generate new token by logging in again
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@system.local", "password": "Admin@123456"}'
```

### Docker Permission Denied
```bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

---

## File Structure

```
USER_MANAGEMENT/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/     # Request handlers (6 files)
│   ├── middleware/      # Express middleware (4 files)
│   ├── migrations/      # Database migrations (8 files)
│   ├── models/          # Sequelize models (8 files)
│   ├── routes/          # API routes (6 files)
│   ├── seeders/         # Initial data (4 files)
│   ├── services/        # Business logic (6 files)
│   └── utils/           # Utilities (5 files)
├── server.js            # Entry point
├── package.json         # Dependencies
├── .env.example         # Environment template
├── Dockerfile           # Container image
├── docker-compose.yml   # Multi-container setup
├── API_DOCUMENTATION.md # API reference
├── SETUP_GUIDE.md       # Installation guide
├── TESTING_GUIDE.md     # Testing procedures
├── DEPLOYMENT_GUIDE.md  # Deployment steps
└── QUICK_REFERENCE.md   # This file
```

---

## Resources

- **API Docs**: See `API_DOCUMENTATION.md`
- **Setup**: See `SETUP_GUIDE.md`
- **Testing**: See `TESTING_GUIDE.md`
- **Deployment**: See `DEPLOYMENT_GUIDE.md`

---

## Support

For issues:
1. Check logs: `npm run dev` or `docker-compose logs -f`
2. Review error messages in response
3. Consult relevant guide file
4. Check database connections
5. Verify environment variables

Last Updated: January 2024
