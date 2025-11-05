# PandaDoc Clone - Deployment Guide

Complete guide for deploying the application on a budget VPS (STRATO 6€/month or similar).

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial VPS Setup](#initial-vps-setup)
3. [SSL Certificate Setup](#ssl-certificate-setup)
4. [Application Deployment](#application-deployment)
5. [Configuration](#configuration)
6. [Daily Operations](#daily-operations)
7. [Backup & Restore](#backup--restore)
8. [Monitoring](#monitoring)
9. [Troubleshooting](#troubleshooting)
10. [Scaling](#scaling)

---

## Prerequisites

### VPS Requirements

- **2-4GB RAM** (minimum 2GB)
- **2 vCPU** cores
- **40-80GB SSD** storage
- **Ubuntu 22.04 LTS** (or similar)
- **Root SSH access**
- **Domain name** pointed to VPS IP

### Local Requirements

- Git
- SSH client
- Text editor

### External Services (Free Tiers)

- **Email**: SendGrid (100 emails/day free) or Mailgun (5,000/month free)
- **Payments**: Stripe (test mode free, pay per transaction)
- **SSL**: Let's Encrypt (free)

---

## Initial VPS Setup

### Step 1: Connect to VPS

```bash
# SSH into your VPS
ssh root@your-vps-ip

# Or if using SSH key
ssh -i ~/.ssh/your-key root@your-vps-ip
```

### Step 2: Run Automated Setup Script

```bash
# Download deployment files
git clone https://github.com/yourcompany/pandadoc-clone.git /var/www/pandadoc
cd /var/www/pandadoc/deployment

# Make scripts executable
chmod +x scripts/*.sh

# Run VPS setup (installs Docker, configures firewall, etc.)
bash scripts/setup-vps.sh
```

This script will:
- ✅ Update system packages
- ✅ Install Docker & Docker Compose
- ✅ Configure firewall (UFW)
- ✅ Set up fail2ban (security)
- ✅ Enable automatic security updates
- ✅ Create monitoring scripts
- ✅ Set up automated backups
- ✅ Configure cron jobs

### Step 3: Configure DNS

Point your domain to the VPS IP:

```
A Record:     yourdomain.com     →  your-vps-ip
A Record:     www.yourdomain.com →  your-vps-ip
```

Wait 5-15 minutes for DNS propagation.

---

## SSL Certificate Setup

### Step 1: Get Let's Encrypt Certificate

```bash
cd /var/www/pandadoc/deployment

# Run SSL setup script
bash scripts/setup-ssl.sh
```

You'll be prompted for:
- Your domain name (e.g., `yourdomain.com`)
- Your email (for SSL renewal notifications)

The script will:
- ✅ Obtain SSL certificates from Let's Encrypt
- ✅ Configure nginx with your domain
- ✅ Set up auto-renewal (via cron)

### Step 2: Verify SSL

```bash
# Test certificate renewal
certbot renew --dry-run
```

---

## Application Deployment

### Step 1: Configure Environment

```bash
cd /var/www/pandadoc/deployment

# Copy environment template
cp .env.example .env

# Edit configuration
nano .env
```

**Required Settings:**

```bash
# Database
DB_PASSWORD=your_secure_password_here

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_minimum_32_characters

# URLs (replace with your domain)
API_URL=https://yourdomain.com/api
FRONTEND_URL=https://yourdomain.com

# Email (SendGrid example)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key
SMTP_FROM_EMAIL=noreply@yourdomain.com

# Stripe (optional, can use test keys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

**Security Tips:**
```bash
# Generate secure passwords
openssl rand -base64 32

# Secure the .env file
chmod 600 .env

# Verify permissions
ls -la .env
```

### Step 2: Deploy Application

```bash
cd /var/www/pandadoc/deployment

# Deploy using script
bash scripts/deploy.sh

# Or use Makefile
make deploy
```

The deployment script will:
1. ✅ Create pre-deployment backup
2. ✅ Pull latest code (if using git)
3. ✅ Build Docker images
4. ✅ Run database migrations
5. ✅ Start all services
6. ✅ Verify application health

### Step 3: Verify Deployment

```bash
# Check service status
docker-compose ps

# Check logs
docker-compose logs -f

# Test health endpoint
curl https://yourdomain.com/health
```

**Expected Output:**
```
pandadoc_postgres    running    5432/tcp
pandadoc_redis       running    6379/tcp
pandadoc_api         running    3001/tcp
pandadoc_nginx       running    80/tcp, 443/tcp
```

---

## Configuration

### Environment Variables

Full list in `.env.example`. Key sections:

#### Core Settings
```bash
NODE_ENV=production
LOG_LEVEL=info
```

#### Database
```bash
DATABASE_URL=postgresql://user:pass@postgres:5432/pandadoc
```

#### File Storage
```bash
FILE_STORAGE_PATH=/app/storage
MAX_FILE_SIZE=52428800  # 50MB
```

#### Feature Flags
```bash
ENABLE_PAYMENTS=true
ENABLE_SSO=false
ENABLE_WEBHOOKS=true
```

### Update Configuration

```bash
# Edit .env
nano /var/www/pandadoc/deployment/.env

# Restart services to apply
docker-compose restart
```

---

## Daily Operations

### Using Makefile Commands

```bash
cd /var/www/pandadoc/deployment

# View all available commands
make help

# Start services
make start

# Stop services
make stop

# Restart services
make restart

# View logs
make logs

# Check status
make status
```

### Common Operations

#### View Logs
```bash
# All services
make logs

# Specific service
make logs-api
make logs-nginx
make logs-db

# Follow logs in real-time
docker-compose logs -f api
```

#### Database Operations
```bash
# Open PostgreSQL shell
make db-shell

# Run migrations
make db-migrate

# Backup database
make db-backup
```

#### Application Shell Access
```bash
# API container
make shell-api

# Database container
make shell-postgres

# Nginx container
make shell-nginx
```

#### Update Application
```bash
# Pull latest code and rebuild
make update

# Or manually
cd /var/www/pandadoc/deployment
git pull origin main
docker-compose build
docker-compose up -d
```

---

## Backup & Restore

### Automatic Backups

Backups run automatically at 2 AM daily (configured during setup).

**Backup includes:**
- PostgreSQL database (compressed SQL dump)
- All uploaded files and documents

**Backup location:** `/var/backups/pandadoc/`

**Retention:** 30 days (older backups auto-deleted)

### Manual Backup

```bash
# Full backup (database + files)
make backup

# Or run script directly
/usr/local/bin/backup-pandadoc.sh

# List backups
ls -lh /var/backups/pandadoc/
```

### Restore from Backup

#### Restore Database

```bash
# List available backups
ls /var/backups/pandadoc/db_*.sql.gz

# Restore specific backup
gunzip -c /var/backups/pandadoc/db_20241201_020000.sql.gz | \
  docker-compose exec -T postgres psql -U pandadoc_user -d pandadoc

# Or use Makefile
make db-restore
```

#### Restore Files

```bash
# List storage backups
ls /var/backups/pandadoc/storage_*.tar.gz

# Extract to temp location first
mkdir /tmp/restore
tar -xzf /var/backups/pandadoc/storage_20241201_020000.tar.gz -C /tmp/restore

# Stop services
docker-compose down

# Replace storage
rm -rf /var/www/pandadoc/deployment/storage
mv /tmp/restore/var/www/pandadoc/deployment/storage /var/www/pandadoc/deployment/

# Start services
docker-compose up -d
```

### Off-Site Backups (Recommended)

For extra safety, copy backups to external storage:

#### Option 1: Backblaze B2 (10GB free)

```bash
# Install B2 CLI
wget https://github.com/Backblaze/B2_Command_Line_Tool/releases/latest/download/b2-linux -O /usr/local/bin/b2
chmod +x /usr/local/bin/b2

# Configure B2
b2 authorize-account <key-id> <application-key>

# Sync backups
b2 sync /var/backups/pandadoc b2://your-bucket-name/pandadoc-backups
```

#### Option 2: Manual SCP

```bash
# Copy backups to local machine
scp root@your-vps:/var/backups/pandadoc/db_*.sql.gz ~/backups/
```

---

## Monitoring

### Health Checks

Automatic monitoring runs every 5 minutes (configured during setup).

**Checks:**
- Services running
- Disk space (alerts if >80%)
- Memory usage (alerts if <20% free)

**Logs:** `/var/log/pandadoc/monitor.log`

### Manual Health Check

```bash
# Check application health
make health

# Or manually
curl https://yourdomain.com/health
curl https://yourdomain.com/api/health
```

### Resource Monitoring

```bash
# Check resource usage
make status

# Continuous monitoring
make monitor

# Docker stats
docker stats

# Disk usage
df -h

# Memory usage
free -h
```

### Log Monitoring

```bash
# View recent errors
docker-compose logs --tail=100 | grep -i error

# Monitor in real-time
docker-compose logs -f | grep -i -E 'error|warn|fail'
```

---

## Troubleshooting

### Services Not Starting

```bash
# Check logs
make logs

# Check specific service
docker-compose logs api

# Restart services
make restart

# Check resource usage
docker stats
free -h
df -h
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check database logs
make logs-db

# Test connection
docker-compose exec postgres psql -U pandadoc_user -d pandadoc -c "SELECT 1;"

# Restart database
docker-compose restart postgres
```

### Out of Memory

```bash
# Check memory usage
free -h

# Identify memory-hungry container
docker stats --no-stream

# Restart services (frees memory)
docker-compose restart

# If persistent, upgrade VPS RAM
```

### Out of Disk Space

```bash
# Check disk usage
df -h

# Find large files
du -sh /var/www/pandadoc/deployment/storage/*

# Clean up Docker
docker system prune -a --volumes

# Remove old backups
find /var/backups/pandadoc -type f -mtime +30 -delete

# Clear logs
truncate -s 0 /var/log/pandadoc/*.log
```

### SSL Certificate Issues

```bash
# Check certificate expiration
certbot certificates

# Renew manually
certbot renew

# Test renewal
certbot renew --dry-run

# Check nginx config
nginx -t

# Restart nginx
docker-compose restart nginx
```

### Application Errors

```bash
# Check API logs for errors
docker-compose logs api | grep -i error

# Check nginx error log
docker-compose logs nginx | grep -i error

# Restart API
docker-compose restart api

# Check environment variables
docker-compose exec api env | grep -i "database\|redis\|jwt"
```

### Database Migrations Failed

```bash
# Check migration status
docker-compose run --rm api npm run migration:show

# Revert last migration
docker-compose run --rm api npm run migration:revert

# Run migrations again
make db-migrate
```

---

## Scaling

### When to Upgrade

Consider upgrading if **3 or more** of these occur:

| Metric | Threshold | Action |
|--------|-----------|--------|
| Active Users | > 50 | Upgrade VPS |
| CPU Usage | > 80% for >1 hour | Upgrade to more vCPUs |
| Memory Usage | > 85% consistently | Upgrade RAM |
| Storage Usage | > 70% | Add storage or S3 |
| Response Time | > 3 seconds | Optimize or scale |

### Upgrade Options

#### Option 1: Upgrade STRATO VPS (€10-30/month)
```bash
# Backup everything
make backup

# Upgrade via STRATO control panel
# (Your data persists)

# No code changes needed!
```

#### Option 2: Migrate to Hetzner Cloud (€5-15/month)
Better price/performance ratio.

```bash
# On old VPS: Create backup
make backup

# Copy backup to new VPS
scp -r /var/backups/pandadoc root@new-vps:/var/backups/

# On new VPS: Run setup
bash scripts/setup-vps.sh

# Restore data
make db-restore
```

#### Option 3: Managed Platform (€50-100/month)

Services like Railway, Render, DigitalOcean App Platform:
- Automatic scaling
- Managed databases
- Built-in monitoring
- Minimal code changes

---

## Quick Reference

### Essential Commands

```bash
# Deploy/Update
make deploy

# Start/Stop
make start
make stop
make restart

# Logs
make logs
make logs-api

# Status
make status

# Backup
make backup

# Health
make health
```

### File Locations

```bash
# Application
/var/www/pandadoc/

# Backups
/var/backups/pandadoc/

# Logs
/var/log/pandadoc/

# SSL Certificates
/etc/letsencrypt/live/yourdomain.com/
```

### Useful Docker Commands

```bash
# View running containers
docker-compose ps

# View logs
docker-compose logs -f

# Execute command in container
docker-compose exec api <command>

# Restart specific service
docker-compose restart api

# Rebuild and restart
docker-compose up -d --build

# Clean up
docker system prune -a
```

---

## Support

### Log Files

- Application logs: `docker-compose logs`
- Monitoring: `/var/log/pandadoc/monitor.log`
- Backups: `/var/log/pandadoc/backup.log`
- Nginx access: `/var/www/pandadoc/deployment/nginx/logs/access.log`
- Nginx errors: `/var/www/pandadoc/deployment/nginx/logs/error.log`

### Getting Help

1. Check logs first: `make logs`
2. Review this troubleshooting guide
3. Check Docker status: `make status`
4. Review recent changes: `git log`

---

## Security Checklist

- ✅ `.env` file has restricted permissions (600)
- ✅ Strong database password (16+ characters)
- ✅ JWT secret is random (32+ characters)
- ✅ SSL certificate is valid
- ✅ Firewall is enabled (UFW)
- ✅ Fail2ban is running
- ✅ Automatic security updates enabled
- ✅ Regular backups configured
- ✅ Off-site backup copies
- ✅ SSH key authentication (disable password auth)

---

## Cost Breakdown

### Monthly Costs

| Service | Cost | Notes |
|---------|------|-------|
| STRATO VPS | €6/month | 2-4GB RAM |
| Domain | €1/month | .com domain |
| SSL | €0 | Let's Encrypt (free) |
| Email | €0 | SendGrid free tier |
| Backblaze B2 | €0-5/month | 10GB free, then ~€0.005/GB |
| **Total** | **€7-12/month** | 💰 |

### Scaling Costs

- **20-50 users**: €15/month (bigger VPS)
- **50-100 users**: €50-100/month (managed platform)
- **100+ users**: €200+/month (cloud infrastructure)

---

## Next Steps

1. ✅ Complete VPS setup
2. ✅ Configure SSL
3. ✅ Deploy application
4. ✅ Test all functionality
5. ✅ Set up monitoring
6. ✅ Configure off-site backups
7. ✅ Invite team members
8. 🚀 Start using!

---

**Congratulations! Your PandaDoc clone is now running on a budget VPS.** 🎉

For questions or issues, check the [Troubleshooting](#troubleshooting) section or review the logs.
