# Deployment Guide - Auth & User Management Service

## Table of Contents
1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Monitoring & Logging](#monitoring--logging)
6. [Scaling & Performance](#scaling--performance)
7. [Backup & Recovery](#backup--recovery)
8. [Troubleshooting](#troubleshooting)

---

## Local Development

### Quick Start

```bash
# 1. Clone repository
git clone <repository-url>
cd USER_MANAGEMENT

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your local PostgreSQL details

# 4. Create database
createdb user_management_db

# 5. Run migrations
npx sequelize-cli db:migrate

# 6. Seed initial data
npx sequelize-cli db:seed:all

# 7. Start development server
npm run dev
```

### Environment Variables

Create `.env` file in project root:

```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=user_management_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_POOL_MAX=5
DB_POOL_MIN=2

# JWT Configuration
JWT_SECRET=your-secret-key-here-min-32-chars
JWT_EXPIRY=1h
REFRESH_TOKEN_EXPIRY=7d

# Password Policy
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SPECIAL=true

# Account Lockout
ACCOUNT_LOCKOUT_ATTEMPTS=5
ACCOUNT_LOCKOUT_DURATION=30

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourapp.com

# Logging
LOG_LEVEL=debug
LOG_FORMAT=combined
```

---

## Docker Deployment

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

### Basic Docker Setup

#### Option 1: Using docker-compose (Recommended)

```bash
# 1. Navigate to project directory
cd USER_MANAGEMENT

# 2. Create .env file
cp .env.example .env
# Update environment variables as needed

# 3. Build and start services
docker-compose up -d

# 4. Run migrations
docker-compose exec api npx sequelize-cli db:migrate

# 5. Seed initial data
docker-compose exec api npx sequelize-cli db:seed:all

# 6. Check service status
docker-compose ps
```

#### Option 2: Manual Docker Build

```bash
# 1. Build the image
docker build -t user-management-api:latest .

# 2. Run the container
docker run -d \
  --name user_management_api \
  -p 3000:3000 \
  -e DB_HOST=postgres \
  -e DB_USER=postgres \
  -e DB_PASSWORD=postgres \
  -e DB_NAME=user_management_db \
  -e JWT_SECRET=your-secret-key \
  user-management-api:latest
```

### Docker Commands

```bash
# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Remove volumes (careful!)
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Execute migration
docker-compose exec api npx sequelize-cli db:migrate

# Access container shell
docker-compose exec api sh

# Health check
docker-compose exec api npm run health-check
```

---

## Production Deployment

### Prerequisites

- Linux server (Ubuntu 20.04+/CentOS 7+)
- Docker and Docker Compose installed
- SSL certificate (Let's Encrypt recommended)
- Database backup strategy
- Monitoring solution

### Deployment Steps

#### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version
```

#### 2. Application Setup

```bash
# Create application directory
sudo mkdir -p /opt/user-management
cd /opt/user-management

# Clone repository
sudo git clone <repository-url> .

# Set permissions
sudo chown -R $USER:$USER .

# Create production environment file
cp .env.example .env.production
# Edit with production values
nano .env.production

# Copy production docker-compose
cp docker-compose.yml docker-compose.production.yml
```

#### 3. Nginx Reverse Proxy Setup

Create `/etc/nginx/sites-available/user-management`:

```nginx
upstream user_management_api {
    server api:3000;
}

server {
    listen 80;
    server_name api.yourdomain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    # SSL certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req zone=api_limit burst=20 nodelay;

    # Proxy configuration
    location / {
        proxy_pass http://user_management_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint (no logging)
    location /health {
        proxy_pass http://user_management_api;
        access_log off;
    }

    # Deny access to sensitive files
    location ~ /\.env {
        deny all;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/user-management /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. SSL Certificate Setup (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Generate certificate
sudo certbot certonly --standalone -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

#### 5. Database Backups

Create `/opt/user-management/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/opt/backups/user-management"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql.gz"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
docker-compose exec -T postgres pg_dump \
  -U $DB_USER \
  $DB_NAME | gzip > $BACKUP_FILE

# Keep only last 30 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

# Upload to S3 (optional)
# aws s3 cp $BACKUP_FILE s3://your-backup-bucket/

echo "Backup completed: $BACKUP_FILE"
```

Schedule with cron:

```bash
# Add to crontab
0 2 * * * /opt/user-management/backup.sh >> /var/log/user-management-backup.log 2>&1
```

#### 6. Start Production Services

```bash
cd /opt/user-management

# Start with production environment
docker-compose -f docker-compose.production.yml up -d

# Run migrations
docker-compose -f docker-compose.production.yml exec api npx sequelize-cli db:migrate

# Seed data
docker-compose -f docker-compose.production.yml exec api npx sequelize-cli db:seed:all

# Verify services
docker-compose -f docker-compose.production.yml ps
```

---

## Environment Configuration

### Development (.env.development)

```env
NODE_ENV=development
LOG_LEVEL=debug
DB_POOL_MAX=5
DB_POOL_MIN=2
JWT_SECRET=dev-secret-key
CORS_ORIGIN=http://localhost:3000
```

### Staging (.env.staging)

```env
NODE_ENV=staging
LOG_LEVEL=info
DB_POOL_MAX=10
DB_POOL_MIN=5
JWT_SECRET=<use-strong-secret>
CORS_ORIGIN=https://staging.yourdomain.com
```

### Production (.env.production)

```env
NODE_ENV=production
LOG_LEVEL=warn
DB_POOL_MAX=20
DB_POOL_MIN=10
JWT_SECRET=<use-very-strong-secret>
CORS_ORIGIN=https://yourdomain.com
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false
```

---

## Monitoring & Logging

### Docker Logs

```bash
# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f api

# View last 100 lines
docker-compose logs --tail=100 api

# View logs with timestamps
docker-compose logs -f --timestamps api
```

### Application Health Monitoring

```bash
# Health check endpoint
curl http://localhost:3000/health

# Response:
# {
#   "status": "OK",
#   "timestamp": "2024-01-15T10:30:00.000Z",
#   "uptime": 3600,
#   "database": "connected"
# }
```

### Prometheus Monitoring (Optional)

Add to `docker-compose.yml`:

```yaml
  prometheus:
    image: prom/prometheus:latest
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana:latest
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
```

---

## Scaling & Performance

### Horizontal Scaling

```bash
# Deploy multiple instances with Docker Swarm
docker swarm init

# Create service
docker service create \
  --name user-management-api \
  --publish 3000:3000 \
  --replicas 3 \
  user-management-api:latest

# Scale service
docker service scale user-management-api=5
```

### Database Connection Pooling

Adjust in `.env`:

```env
DB_POOL_MAX=30      # For high traffic
DB_POOL_MIN=10
DB_POOL_IDLE_TIMEOUT=10000
```

### Caching Strategy

Add Redis to `docker-compose.yml`:

```yaml
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
```

---

## Backup & Recovery

### Database Backup

```bash
# Manual backup
docker-compose exec postgres pg_dump -U postgres user_management_db > backup.sql

# Compressed backup
docker-compose exec postgres pg_dump -U postgres user_management_db | gzip > backup.sql.gz

# Restore from backup
docker-compose exec -T postgres psql -U postgres user_management_db < backup.sql
```

### Backup Verification

```bash
# Test restore in temporary database
docker-compose exec postgres createdb -U postgres test_backup
docker-compose exec -T postgres psql -U postgres test_backup < backup.sql

# Run verification query
docker-compose exec postgres psql -U postgres test_backup -c "SELECT COUNT(*) FROM users;"

# Cleanup
docker-compose exec postgres dropdb -U postgres test_backup
```

---

## Troubleshooting

### Service Won't Start

```bash
# Check logs
docker-compose logs api

# Check database connection
docker-compose exec api node -e "const db = require('./src/config/database'); db.authenticate().then(() => console.log('Connected')).catch(e => console.error(e))"

# Verify environment variables
docker-compose exec api env | grep DB_
```

### Database Connection Errors

```bash
# Check PostgreSQL service
docker-compose ps postgres

# Test database connection
docker-compose exec postgres psql -U postgres -l

# Check network
docker network ls
docker network inspect user_management_network
```

### Memory Issues

```bash
# Check resource usage
docker stats

# Adjust container limits in docker-compose.yml
services:
  api:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

### Disk Space Issues

```bash
# Check Docker disk usage
docker system df

# Clean up unused resources
docker system prune -a

# Remove specific images
docker rmi <image-id>
```

---

## Security Checklist

- [ ] All environment variables are set securely
- [ ] JWT_SECRET is strong (32+ characters)
- [ ] SSL/TLS certificate is configured
- [ ] Database backups are encrypted
- [ ] Firewall rules restrict access to necessary ports only
- [ ] API rate limiting is enabled
- [ ] CORS is properly configured
- [ ] Sensitive logging is disabled in production
- [ ] Database credentials are not in version control
- [ ] Security headers are configured in reverse proxy
- [ ] Regular security updates are applied

---

## Performance Checklist

- [ ] Database connection pooling is optimized
- [ ] Query performance is monitored
- [ ] Response times are acceptable
- [ ] Memory usage is stable
- [ ] CPU usage is within limits
- [ ] Caching strategy is implemented
- [ ] Load balancing is configured for multiple instances
- [ ] CDN is used for static assets (if applicable)
- [ ] Database indexes are optimized
- [ ] Slow queries are identified and optimized

---

## Maintenance

### Regular Tasks

```bash
# Weekly: Check logs for errors
docker-compose logs --tail=1000 api | grep ERROR

# Monthly: Update dependencies
npm update

# Quarterly: Perform security audit
npm audit
docker-compose images | awk '{print $1}' | xargs docker pull

# Annually: Backup database to external storage
# Review and optimize database indexes
# Perform load testing
```

---

For questions or issues, refer to SETUP_GUIDE.md and TESTING_GUIDE.md
