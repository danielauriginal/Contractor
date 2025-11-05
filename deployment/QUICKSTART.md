# Quick Start Guide

Get your PandaDoc clone running in **30 minutes or less**.

---

## 🚀 For Production (VPS)

### Prerequisites
- Ubuntu VPS (2-4GB RAM)
- Domain pointed to VPS IP
- Root SSH access

### Steps

```bash
# 1. SSH into VPS
ssh root@your-vps-ip

# 2. Clone repository
git clone https://github.com/yourcompany/pandadoc-clone.git /var/www/pandadoc
cd /var/www/pandadoc/deployment

# 3. Run setup (installs Docker, firewall, etc.)
chmod +x scripts/*.sh
bash scripts/setup-vps.sh

# 4. Set up SSL
bash scripts/setup-ssl.sh
# Enter your domain and email when prompted

# 5. Configure environment
cp .env.example .env
nano .env
# Set DB_PASSWORD, JWT_SECRET, SMTP settings, API_URL, FRONTEND_URL

# 6. Deploy!
bash scripts/deploy.sh

# 7. Verify
curl https://yourdomain.com/health
```

**Done!** Access your application at `https://yourdomain.com`

---

## 💻 For Local Development

### Prerequisites
- Docker & Docker Compose installed
- Node.js 20+ (optional, for running outside Docker)
- Git

### Steps

```bash
# 1. Clone repository
git clone https://github.com/yourcompany/pandadoc-clone.git
cd pandadoc-clone/deployment

# 2. Start development environment
docker-compose -f docker-compose.dev.yml up -d

# 3. Access applications
# Frontend:  http://localhost:3000
# API:       http://localhost:3001
# MailHog:   http://localhost:8025 (email testing)
# pgAdmin:   http://localhost:5050 (database UI)

# 4. View logs
docker-compose -f docker-compose.dev.yml logs -f

# 5. Stop when done
docker-compose -f docker-compose.dev.yml down
```

**Development URLs:**
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **API Docs**: http://localhost:3001/api-docs
- **Email Testing**: http://localhost:8025
- **Database UI**: http://localhost:5050

---

## 📝 Environment Configuration

### Production `.env` (Minimal)

```bash
# Database
DB_PASSWORD=your_secure_password_here

# JWT Secret (generate: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_minimum_32_characters_long

# URLs
API_URL=https://yourdomain.com/api
FRONTEND_URL=https://yourdomain.com

# Email (SendGrid example)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=YOUR_SENDGRID_API_KEY
SMTP_FROM_EMAIL=noreply@yourdomain.com

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Development (No Configuration Needed)

The `docker-compose.dev.yml` has everything pre-configured with defaults.

---

## 🛠️ Common Commands

### Production

```bash
cd /var/www/pandadoc/deployment

# Start/Stop/Restart
make start
make stop
make restart

# View logs
make logs

# Check status
make status

# Backup
make backup

# Deploy updates
make deploy
```

### Development

```bash
cd pandadoc-clone/deployment

# Start
docker-compose -f docker-compose.dev.yml up -d

# Logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop
docker-compose -f docker-compose.dev.yml down

# Rebuild
docker-compose -f docker-compose.dev.yml up -d --build
```

---

## 🔍 Verify Installation

### Health Checks

```bash
# Production
curl https://yourdomain.com/health
curl https://yourdomain.com/api/health

# Development
curl http://localhost:3000
curl http://localhost:3001/health
```

### Check Services

```bash
# Production
docker-compose ps

# Development
docker-compose -f docker-compose.dev.yml ps
```

**Expected output:**
```
NAME                  STATUS              PORTS
pandadoc_postgres     Up                  5432/tcp
pandadoc_redis        Up                  6379/tcp
pandadoc_api          Up                  3001/tcp
pandadoc_nginx        Up                  80/tcp, 443/tcp
```

---

## 🐛 Troubleshooting

### Services won't start

```bash
# Check logs
docker-compose logs

# Check resources
docker stats
free -h
df -h

# Restart
docker-compose restart
```

### Can't connect to database

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Test connection
docker-compose exec postgres psql -U pandadoc_user -d pandadoc -c "SELECT 1;"
```

### Permission errors

```bash
# Fix .env permissions
chmod 600 .env

# Fix storage permissions
chmod -R 755 storage
```

---

## 📚 Next Steps

1. **Read the full [Deployment Guide](./README.md)**
2. **Review [Architecture Documentation](../budget-vps-architecture.md)**
3. **Check [API Specifications](../pandadoc-clone-specification.md)**
4. **Set up monitoring and backups**
5. **Invite your team!**

---

## 🆘 Need Help?

1. Check logs: `make logs` or `docker-compose logs`
2. Review [Troubleshooting](./README.md#troubleshooting)
3. Check resource usage: `make status`
4. Verify configuration: `.env` file

---

## 📊 Resource Usage

### Production (Minimal Config)

```
PostgreSQL:  300MB RAM
Redis:       100MB RAM
NestJS API:  400MB RAM
Nginx:       50MB RAM
System:      300MB RAM
───────────────────────
Total:       ~1.15GB (fits in 2GB VPS!)
```

### Development (With Tools)

```
PostgreSQL:  300MB RAM
Redis:       50MB RAM
NestJS API:  400MB RAM
Next.js:     400MB RAM
MailHog:     50MB RAM
pgAdmin:     100MB RAM
───────────────────────
Total:       ~1.3GB
```

---

## ⚡ Performance Tips

### For 2GB VPS

1. Use Next.js **static export** (less memory)
2. Disable Redis if really tight on RAM
3. Reduce PostgreSQL `shared_buffers` to 128MB
4. Monitor with `make monitor`

### For 4GB VPS

Default configuration works perfectly! 🎉

---

## 🔐 Security Checklist

Before going live:

- [ ] Strong database password (16+ chars)
- [ ] Strong JWT secret (32+ chars)
- [ ] `.env` file permissions set to 600
- [ ] SSL certificate configured
- [ ] Firewall enabled (UFW)
- [ ] Fail2ban running
- [ ] Backups configured
- [ ] Domain DNS configured correctly

---

## 💰 Cost Estimate

### Production (Monthly)
- VPS: €6
- Domain: €1
- SSL: €0 (Let's Encrypt)
- Email: €0 (SendGrid free tier)
- **Total: €7/month** 💰

### Scaling
- 20-50 users: €15/month
- 50-100 users: €50/month
- 100+ users: €200+/month

---

**That's it! Your document management platform is ready.** 🚀

Start with development, test everything, then deploy to production when ready.
