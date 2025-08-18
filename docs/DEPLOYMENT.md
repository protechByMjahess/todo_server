# Deployment & Operations Documentation

This document provides comprehensive information about deploying, operating, and maintaining the Todo Server in various environments.

## Overview

The Todo Server is designed to be deployed across multiple environments with different configurations and requirements. This guide covers development, staging, and production deployments.

## Environment Types

### Development Environment
- **Purpose**: Local development and testing
- **Database**: Local PostgreSQL instance
- **Features**: Hot reload, detailed logging, debug mode
- **Security**: Basic security measures

### Staging Environment
- **Purpose**: Pre-production testing and validation
- **Database**: Staging PostgreSQL instance
- **Features**: Production-like configuration, monitoring
- **Security**: Production-level security

### Production Environment
- **Purpose**: Live application serving real users
- **Database**: Production PostgreSQL with high availability
- **Features**: Performance optimized, minimal logging
- **Security**: Maximum security measures

## Prerequisites

### System Requirements

- **Node.js**: 18.x or higher
- **PostgreSQL**: 12.x or higher
- **Memory**: Minimum 512MB RAM
- **Storage**: Minimum 1GB available space
- **Network**: Outbound internet access for email services

### Software Dependencies

```bash
# Core dependencies
- Node.js 18+
- npm or yarn
- PostgreSQL 12+
- Git

# Optional but recommended
- Docker & Docker Compose
- PM2 (Process Manager)
- Nginx (Reverse Proxy)
- Redis (Caching, optional)
```

## Local Development Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd todo-server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create `.env` file:

```env
# Development Environment
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/todo_dev"

# JWT
JWT_SECRET="dev-secret-key-change-in-production"
JWT_REFRESH_SECRET="dev-refresh-secret-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Email (Development)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-dev-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_FROM="your-dev-email@gmail.com"

# Logging
LOG_LEVEL="debug"
LOG_FORMAT="dev"
```

### 4. Database Setup

```bash
# Start PostgreSQL (if using Docker)
docker run --name postgres-dev -e POSTGRES_PASSWORD=password -e POSTGRES_DB=todo_dev -p 5432:5432 -d postgres:15

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 5. Start Development Server

```bash
# Start with hot reload
npm run start:dev

# Start in debug mode
npm run start:debug
```

## Docker Deployment

### Dockerfile

```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Generate Prisma client
RUN npx prisma generate

# Build application
COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Copy built application
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

# Switch to non-root user
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node dist/health-check.js

# Start application
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://todo_user:todo_pass@postgres:5432/todo_prod
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - EMAIL_HOST=${EMAIL_HOST}
      - EMAIL_USER=${EMAIL_USER}
      - EMAIL_PASS=${EMAIL_PASS}
    depends_on:
      - postgres
    restart: unless-stopped
    networks:
      - todo-network

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=todo_prod
      - POSTGRES_USER=todo_user
      - POSTGRES_PASSWORD=todo_pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"
    restart: unless-stopped
    networks:
      - todo-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
    networks:
      - todo-network

volumes:
  postgres_data:

networks:
  todo-network:
    driver: bridge
```

### Docker Commands

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Access database
docker-compose exec postgres psql -U todo_user -d todo_prod
```

## Production Deployment

### 1. Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx
sudo apt install nginx -y

# Install PM2
sudo npm install -g pm2
```

### 2. Application Deployment

```bash
# Create application directory
sudo mkdir -p /var/www/todo-server
sudo chown $USER:$USER /var/www/todo-server

# Clone repository
cd /var/www/todo-server
git clone <repository-url> .

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Generate Prisma client
npx prisma generate
```

### 3. Environment Configuration

Create production `.env`:

```env
# Production Environment
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL="postgresql://todo_user:secure_password@localhost:5432/todo_prod"

# JWT (Use strong, unique secrets)
JWT_SECRET="your-256-bit-production-secret-key"
JWT_REFRESH_SECRET="your-256-bit-production-refresh-secret"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Email
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-production-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_FROM="your-production-email@gmail.com"

# Logging
LOG_LEVEL="info"
LOG_FORMAT="json"

# Security
ALLOWED_ORIGINS="https://yourdomain.com"
```

### 4. Database Setup

```bash
# Create database user
sudo -u postgres createuser --interactive todo_user

# Create database
sudo -u postgres createdb todo_prod

# Set password
sudo -u postgres psql -c "ALTER USER todo_user PASSWORD 'secure_password';"

# Run migrations
npx prisma migrate deploy
```

### 5. PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'todo-server',
    script: 'dist/main.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
```

### 6. Start with PM2

```bash
# Start application
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup

# Monitor application
pm2 monit
```

## Nginx Configuration

### Reverse Proxy Setup

```nginx
# /etc/nginx/sites-available/todo-server
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    
    # API endpoints
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://localhost:3000;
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
    
    # Static files (if any)
    location / {
        root /var/www/todo-server/public;
        try_files $uri $uri/ /index.html;
    }
    
    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

### Enable Site

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/todo-server /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

## SSL Certificate (Let's Encrypt)

### Install Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Monitoring & Logging

### Application Logs

```bash
# View PM2 logs
pm2 logs todo-server

# View specific log files
tail -f logs/combined.log
tail -f logs/err.log

# Log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### System Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs -y

# Monitor system resources
htop
iotop
nethogs

# Monitor disk usage
df -h
du -sh /var/www/todo-server/*
```

### Database Monitoring

```sql
-- Check active connections
SELECT count(*) FROM pg_stat_activity WHERE state = 'active';

-- Check slow queries
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Backup & Recovery

### Database Backup

```bash
# Create backup script
cat > /var/www/todo-server/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/todo-server"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="todo_prod"
DB_USER="todo_user"

mkdir -p $BACKUP_DIR

# Database backup
pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/db_backup_$DATE.sql.gz

# Application backup
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz -C /var/www todo-server

# Clean old backups (keep 7 days)
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
EOF

# Make executable
chmod +x /var/www/todo-server/backup.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add: 0 2 * * * /var/www/todo-server/backup.sh
```

### Recovery Procedures

```bash
# Database recovery
gunzip -c /var/backups/todo-server/db_backup_20240115_020000.sql.gz | psql -U todo_user -h localhost todo_prod

# Application recovery
cd /var/www
rm -rf todo-server
tar -xzf /var/backups/todo-server/app_backup_20240115_020000.tar.gz
cd todo-server
npm ci --only=production
npx prisma generate
pm2 restart todo-server
```

## Performance Optimization

### Node.js Optimization

```bash
# Increase file descriptor limits
echo "* soft nofile 65536" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 65536" | sudo tee -a /etc/security/limits.conf

# Optimize PM2 settings
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

### Database Optimization

```sql
-- Update table statistics
ANALYZE users;
ANALYZE todos;

-- Create performance indexes
CREATE INDEX CONCURRENTLY idx_todos_user_priority ON todos(user_id, priority);
CREATE INDEX CONCURRENTLY idx_todos_user_completed ON todos(user_id, completed);
CREATE INDEX CONCURRENTLY idx_todos_user_due_date ON todos(user_id, due_date);

-- Optimize PostgreSQL settings
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;
ALTER SYSTEM SET wal_buffers = '16MB';
ALTER SYSTEM SET default_statistics_target = 100;

-- Reload configuration
SELECT pg_reload_conf();
```

## Scaling Strategies

### Horizontal Scaling

```bash
# Load balancer configuration (HAProxy example)
global
    daemon
    maxconn 4096

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms

frontend http_front
    bind *:80
    bind *:443 ssl crt /etc/ssl/certs/yourdomain.com.pem
    redirect scheme https if !{ ssl_fc }
    
    acl is_api path_beg /api
    use_backend api_servers if is_api
    default_backend static_servers

backend api_servers
    balance roundrobin
    server app1 127.0.0.1:3001 check
    server app2 127.0.0.1:3002 check
    server app3 127.0.0.1:3003 check

backend static_servers
    server static 127.0.0.1:8080 check
```

### Vertical Scaling

```bash
# Increase PM2 instances based on CPU cores
pm2 scale todo-server 4

# Monitor performance
pm2 monit
htop
```

## Troubleshooting

### Common Issues

1. **Application Won't Start**
```bash
# Check logs
pm2 logs todo-server

# Check environment
pm2 env todo-server

# Restart application
pm2 restart todo-server
```

2. **Database Connection Issues**
```bash
# Test database connection
psql -U todo_user -h localhost -d todo_prod -c "SELECT 1;"

# Check PostgreSQL status
sudo systemctl status postgresql

# Check database logs
sudo tail -f /var/log/postgresql/postgresql-15-main.log
```

3. **High Memory Usage**
```bash
# Check memory usage
pm2 monit
htop

# Restart with memory limit
pm2 restart todo-server --max-memory-restart 1G
```

### Performance Issues

1. **Slow API Responses**
```bash
# Check database performance
sudo -u postgres pg_stat_statements_reset();
# ... run some queries ...
SELECT query, calls, total_time, mean_time FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;

# Check application logs for slow operations
grep "slow" logs/combined.log
```

2. **High CPU Usage**
```bash
# Profile Node.js application
pm2 profile todo-server

# Check for memory leaks
pm2 monit
```

## Maintenance Procedures

### Regular Maintenance

```bash
# Daily
- Check application logs for errors
- Monitor system resources
- Verify backup completion

# Weekly
- Update system packages
- Review performance metrics
- Clean old log files

# Monthly
- Security updates
- Performance optimization
- Backup restoration test
```

### Update Procedures

```bash
# Application update
cd /var/www/todo-server
git pull origin main
npm ci --only=production
npm run build
npx prisma generate
pm2 restart todo-server

# Database migration
npx prisma migrate deploy

# Verify update
curl -f http://localhost:3000/health
```

## Security Hardening

### Firewall Configuration

```bash
# Install UFW
sudo apt install ufw -y

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### System Hardening

```bash
# Disable root login
sudo passwd -l root

# Configure fail2ban
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Regular security updates
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

This comprehensive deployment guide ensures your Todo Server is deployed securely, efficiently, and with proper monitoring in place.
