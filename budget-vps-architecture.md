# Budget-Optimized Architecture for STRATO VPS
## Document Management Platform for Internal Use (1-20 Users)

---

## Executive Summary

This document provides a **cost-optimized architecture** for running a document management and e-signature platform on a **6€/month STRATO VPS**. This architecture is suitable for:

- **Internal company tool** (not public SaaS)
- **1-20 users** (controlled environment)
- **Budget constraint**: ~6€/month hosting
- **All core features preserved** (document management, e-signatures, templates, CPQ, approvals, forms, payments)

**Key Differences from Enterprise Architecture:**
- ✅ Monolithic application instead of microservices
- ✅ Single database (PostgreSQL) instead of multiple
- ✅ On-VPS file storage instead of S3/CDN
- ✅ Simplified deployment (Docker Compose)
- ✅ Same features, simpler implementation
- ✅ Can scale later if needed

---

## 1. STRATO VPS Specifications

### Typical 6€/month VPS Specs:
- **CPU**: 1-2 vCores
- **RAM**: 2-4 GB
- **Storage**: 40-80 GB SSD
- **Bandwidth**: 1-2 TB/month
- **OS**: Ubuntu 22.04 LTS (recommended)

**This is sufficient for 1-20 users with reasonable document usage.**

---

## 2. Simplified Technology Stack

### Single-Stack Architecture (Monolithic)

Instead of multiple microservices, we'll build a **single application** that's easier to deploy and maintain:

#### Backend: **Node.js with NestJS** (All-in-One)
- Single codebase with modular structure
- All services in one application
- Reduces memory overhead
- Easier debugging and deployment

#### Frontend: **Next.js 14+** (Static Export or Self-Hosted)
Choose one approach:

**Option A: Static Export** (Recommended for budget)
- Build Next.js as static files
- Serve via Nginx on same VPS
- Lower memory usage
- No Node.js server needed for frontend

**Option B: Full Next.js with SSR**
- Better SEO (not critical for internal tool)
- More memory usage (~512MB)
- Dynamic routing benefits

**Recommendation for 6€ VPS: Option A (Static Export)**

#### Database: **PostgreSQL 15** (Single Database)
- All data in one database
- Use JSONB columns for flexible document content (replaces MongoDB)
- Efficient, mature, reliable
- ~200-300MB RAM usage

#### Cache: **Redis** (Optional, but recommended)
- Session storage
- Job queue (for async tasks like PDF generation)
- ~50-100MB RAM usage
- Can be disabled initially if RAM is tight

#### File Storage: **Local Filesystem**
- Store PDFs and uploads on VPS
- Path: `/var/app/storage/documents`
- Automatic backups to external location
- Can migrate to S3 later if needed

#### Email: **SMTP Provider** (Free Tier)
- SendGrid (100 emails/day free)
- Mailgun (5,000 emails/month free)
- AWS SES (62,000 emails/month free tier first year)

---

## 3. Optimized Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    STRATO VPS (6€/month)                     │
│                      Ubuntu 22.04 LTS                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                    Nginx (Reverse Proxy)                │ │
│  │              - SSL/TLS (Let's Encrypt)                  │ │
│  │              - Static file serving                      │ │
│  └───────┬────────────────────────┬───────────────────────┘ │
│          │                        │                          │
│          │                        │                          │
│  ┌───────▼─────────┐     ┌────────▼──────────┐             │
│  │   Next.js App   │     │   NestJS API      │             │
│  │ (Static Files)  │     │  (Port 3001)      │             │
│  │                 │     │                   │             │
│  │  - Dashboard    │     │  - Auth Service   │             │
│  │  - Doc Editor   │     │  - Doc Service    │             │
│  │  - Templates    │     │  - Template Svc   │             │
│  │  - Forms        │     │  - Signature Svc  │             │
│  └─────────────────┘     │  - CPQ Service    │             │
│                          │  - Approval Svc   │             │
│                          │  - Payment Svc    │             │
│                          │  - Form Service   │             │
│                          └────────┬──────────┘             │
│                                   │                         │
│                          ┌────────▼──────────┐             │
│                          │   PostgreSQL 15   │             │
│                          │   (Port 5432)     │             │
│                          │                   │             │
│                          │  - All data       │             │
│                          │  - JSONB content  │             │
│                          └───────────────────┘             │
│                                                              │
│                          ┌───────────────────┐             │
│                          │   Redis           │             │
│                          │   (Port 6379)     │             │
│                          │  - Sessions       │             │
│                          │  - Job Queue      │             │
│                          └───────────────────┘             │
│                                                              │
│                          ┌───────────────────┐             │
│                          │  File Storage     │             │
│                          │  /var/app/storage │             │
│                          │  - Documents      │             │
│                          │  - PDFs           │             │
│                          │  - Uploads        │             │
│                          └───────────────────┘             │
│                                                              │
└──────────────────────────────────────────────────────────────┘

External Services (Free Tiers):
- SendGrid/Mailgun (Email)
- Let's Encrypt (SSL)
```

---

## 4. Memory Budget Breakdown

For a **2-4GB RAM VPS**, here's the allocation:

| Service | RAM Usage | Priority |
|---------|-----------|----------|
| **Ubuntu System** | ~200-300 MB | Required |
| **Nginx** | ~50 MB | Required |
| **PostgreSQL** | ~200-400 MB | Required |
| **NestJS API** | ~300-500 MB | Required |
| **Redis** | ~50-100 MB | Recommended |
| **Next.js (if SSR)** | ~300-400 MB | Optional |
| **Buffer/Cache** | ~200-500 MB | - |
| **Total** | **1.3-2.5 GB** | - |

**Result**: ✅ Comfortably fits in 2-4GB RAM with room to spare

**For tight memory (2GB VPS):**
- Use Next.js static export (saves ~400MB)
- Reduce PostgreSQL shared_buffers to 128MB
- Consider disabling Redis initially

---

## 5. Modified Database Schema

### PostgreSQL-Only Design

Since we're not using MongoDB, we'll use **PostgreSQL JSONB** for flexible document content:

```sql
-- Documents table with JSONB content
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id),
    created_by UUID REFERENCES users(id),
    template_id UUID REFERENCES templates(id),

    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'draft',

    -- Document content stored as JSONB (replaces MongoDB)
    content JSONB NOT NULL,
    -- Example structure:
    -- {
    --   "pages": [...],
    --   "variables": {...},
    --   "fields": {...}
    -- }

    -- Filled data (for sent documents)
    filled_data JSONB,

    -- PDF file path on local storage
    pdf_file_path TEXT,
    pdf_generated_at TIMESTAMP,

    metadata JSONB,

    expires_at TIMESTAMP,
    completed_at TIMESTAMP,

    view_count INTEGER DEFAULT 0,
    last_viewed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create GIN indexes for JSONB querying
CREATE INDEX idx_documents_content ON documents USING GIN (content);
CREATE INDEX idx_documents_filled_data ON documents USING GIN (filled_data);
CREATE INDEX idx_documents_metadata ON documents USING GIN (metadata);

-- Full-text search on document name (replaces Elasticsearch)
CREATE INDEX idx_documents_name_search ON documents USING GIN (to_tsvector('english', name));

-- Example JSONB query (searching within document content)
-- SELECT * FROM documents
-- WHERE content @> '{"variables": {"client_name": "Acme Corp"}}';
```

**Benefits of JSONB over separate MongoDB:**
- ✅ One database to maintain
- ✅ ACID transactions across all data
- ✅ Powerful querying with GIN indexes
- ✅ Lower memory footprint
- ✅ Native JSON operations in PostgreSQL

---

## 6. Deployment Strategy

### Docker Compose Setup

Simple, single-command deployment:

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15-alpine
    container_name: pandadoc_postgres
    environment:
      POSTGRES_DB: pandadoc
      POSTGRES_USER: pandadoc_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    ports:
      - "127.0.0.1:5432:5432"
    restart: unless-stopped
    # Memory limit for 2GB VPS
    mem_limit: 400m
    shm_size: 128m

  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: pandadoc_redis
    command: redis-server --maxmemory 100mb --maxmemory-policy allkeys-lru
    ports:
      - "127.0.0.1:6379:6379"
    restart: unless-stopped
    mem_limit: 100m

  # NestJS API Backend
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: pandadoc_api
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://pandadoc_user:${DB_PASSWORD}@postgres:5432/pandadoc
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
      FILE_STORAGE_PATH: /app/storage
    volumes:
      - ./storage:/app/storage
    ports:
      - "127.0.0.1:3001:3001"
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    mem_limit: 500m

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: pandadoc_nginx
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./frontend/out:/usr/share/nginx/html:ro  # Next.js static export
      - ./storage:/var/www/storage:ro  # Serve uploaded files
      - ./ssl:/etc/nginx/ssl:ro  # SSL certificates
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - api
    restart: unless-stopped
    mem_limit: 50m

volumes:
  postgres_data:
    driver: local

networks:
  default:
    name: pandadoc_network
```

### Nginx Configuration

```nginx
# nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # File upload size limit
    client_max_body_size 50M;

    # Rate limiting (basic DDoS protection)
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

    # Upstream API
    upstream api_backend {
        server api:3001;
    }

    # HTTP -> HTTPS redirect
    server {
        listen 80;
        server_name yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    # Main HTTPS server
    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        # SSL certificates (Let's Encrypt)
        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        # SSL optimization
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # Frontend (Next.js static export)
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri.html $uri/ /index.html;
            expires 1h;
            add_header Cache-Control "public, must-revalidate";
        }

        # API proxy
        location /api {
            limit_req zone=api_limit burst=20 nodelay;
            proxy_pass http://api_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
            proxy_read_timeout 300s;
        }

        # Serve uploaded documents (with authentication check)
        location /storage {
            internal;  # Only accessible via X-Accel-Redirect from API
            alias /var/www/storage;
        }

        # Health check
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
    }
}
```

---

## 7. Installation & Setup Guide

### Step 1: Prepare VPS

```bash
# SSH into your STRATO VPS
ssh root@your-vps-ip

# Update system
apt update && apt upgrade -y

# Install required packages
apt install -y docker.io docker-compose git nginx certbot python3-certbot-nginx ufw

# Start Docker
systemctl start docker
systemctl enable docker

# Create application directory
mkdir -p /var/www/pandadoc
cd /var/www/pandadoc
```

### Step 2: Configure Firewall

```bash
# Allow SSH, HTTP, HTTPS
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# Enable firewall
ufw --force enable

# Check status
ufw status
```

### Step 3: Set Up SSL Certificate (Let's Encrypt)

```bash
# Stop nginx if running
systemctl stop nginx

# Get certificate (replace with your domain)
certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Certificates will be in:
# /etc/letsencrypt/live/yourdomain.com/fullchain.pem
# /etc/letsencrypt/live/yourdomain.com/privkey.pem

# Set up auto-renewal
certbot renew --dry-run

# Add cron job for renewal
crontab -e
# Add: 0 3 * * * certbot renew --quiet --post-hook "docker-compose restart nginx"
```

### Step 4: Clone & Configure Application

```bash
# Clone your repository
git clone https://github.com/yourcompany/pandadoc-clone.git /var/www/pandadoc

cd /var/www/pandadoc

# Create environment file
cat > .env << EOF
# Database
DB_PASSWORD=your-secure-password-here
DATABASE_URL=postgresql://pandadoc_user:your-secure-password-here@postgres:5432/pandadoc

# JWT
JWT_SECRET=your-jwt-secret-minimum-32-characters-long

# Redis
REDIS_URL=redis://redis:6379

# Email (SendGrid example)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key

# Application
NODE_ENV=production
API_URL=https://yourdomain.com/api
FRONTEND_URL=https://yourdomain.com

# Payment (optional)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
EOF

# Secure the environment file
chmod 600 .env

# Create storage directory
mkdir -p storage/{documents,uploads,temp}
chmod 755 storage
```

### Step 5: Deploy Application

```bash
# Build and start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Verify services are running
docker-compose ps

# Run database migrations
docker-compose exec api npm run migration:run

# Create initial admin user (optional)
docker-compose exec api npm run seed:admin
```

### Step 6: Set Up Automated Backups

```bash
# Create backup script
cat > /usr/local/bin/backup-pandadoc.sh << 'EOF'
#!/bin/bash
BACKUP_DIR=/var/backups/pandadoc
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
docker-compose exec -T postgres pg_dump -U pandadoc_user pandadoc | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup storage files
tar -czf $BACKUP_DIR/storage_$DATE.tar.gz /var/www/pandadoc/storage

# Keep only last 30 days of backups
find $BACKUP_DIR -type f -mtime +30 -delete

echo "Backup completed: $DATE"
EOF

chmod +x /usr/local/bin/backup-pandadoc.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-pandadoc.sh >> /var/log/pandadoc-backup.log 2>&1
```

---

## 8. Performance Optimization for Budget VPS

### PostgreSQL Tuning for 2-4GB RAM

```bash
# Edit PostgreSQL config
docker-compose exec postgres bash

# Inside container
cat >> /var/lib/postgresql/data/postgresql.conf << EOF

# Memory settings for 2-4GB RAM VPS
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 2GB

# Logging (disable for production to save IO)
logging_collector = off

# Connection settings (for small team)
max_connections = 50
EOF

# Restart PostgreSQL
docker-compose restart postgres
```

### Application-Level Caching

```typescript
// backend/src/config/cache.config.ts
import { CacheModuleOptions } from '@nestjs/cache-manager';

export const cacheConfig: CacheModuleOptions = {
  ttl: 300, // 5 minutes default
  max: 100, // Maximum items in cache

  // Aggressive caching for read-heavy operations
  isGlobal: true,
};

// Cache document metadata
@UseInterceptors(CacheInterceptor)
@CacheTTL(600) // 10 minutes
@Get(':id')
async getDocument(@Param('id') id: string) {
  return this.documentService.findOne(id);
}
```

### Frontend Performance

```typescript
// next.config.js
module.exports = {
  // Static export for minimal resource usage
  output: 'export',

  // Image optimization
  images: {
    unoptimized: true, // Required for static export
  },

  // Disable source maps in production
  productionBrowserSourceMaps: false,

  // Compression
  compress: true,

  // Bundle size optimization
  swcMinify: true,
};
```

---

## 9. Monitoring & Maintenance

### Simple Health Monitoring

```bash
# Create monitoring script
cat > /usr/local/bin/check-pandadoc.sh << 'EOF'
#!/bin/bash

# Check if services are running
if ! docker-compose ps | grep -q "Up"; then
    echo "Services down! Restarting..."
    cd /var/www/pandadoc
    docker-compose restart

    # Send email alert (optional)
    echo "PandaDoc services restarted" | mail -s "Alert: Services Restarted" admin@yourdomain.com
fi

# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "Warning: Disk usage at $DISK_USAGE%"
fi

# Check memory
FREE_MEM=$(free -m | awk 'NR==2{printf "%.0f", $7*100/$2}')
if [ $FREE_MEM -lt 20 ]; then
    echo "Warning: Low memory (only $FREE_MEM% free)"
fi
EOF

chmod +x /usr/local/bin/check-pandadoc.sh

# Run every 5 minutes
crontab -e
# Add: */5 * * * * /usr/local/bin/check-pandadoc.sh >> /var/log/pandadoc-health.log 2>&1
```

### Log Management

```bash
# Limit Docker logs to prevent disk fill-up
cat > /etc/docker/daemon.json << EOF
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
EOF

systemctl restart docker
```

---

## 10. Scaling Path (When You Outgrow the VPS)

### Signs You Need to Upgrade:

1. **More than 20 active users**
2. **CPU consistently > 80%**
3. **Memory consistently > 85%**
4. **Storage > 70% full**
5. **Response times > 3 seconds**

### Scaling Options:

#### Option 1: Upgrade STRATO VPS (€10-30/month)
- More RAM (8-16 GB)
- More CPU cores
- More storage
- **Easiest migration**: Same architecture, just bigger

#### Option 2: Move to Hetzner Cloud (€5-15/month)
- Better price/performance
- More flexible scaling
- Keep same Docker Compose setup
- **Migration**: Simple VPS-to-VPS transfer

#### Option 3: Move to Managed Services (€50-100/month)
- DigitalOcean App Platform
- Railway, Render, Fly.io
- Managed PostgreSQL
- **Migration**: Minimal code changes

#### Option 4: Cloud Provider (AWS/GCP) (€100+/month)
- Full scalability
- Use original enterprise architecture
- **Migration**: Refactor to microservices

---

## 11. Cost Comparison

### Current Budget Setup:

| Service | Cost | Notes |
|---------|------|-------|
| **STRATO VPS** | €6/month | Hosting |
| **Domain** | €1/month | yourdomain.com |
| **SSL Certificate** | €0 | Let's Encrypt (free) |
| **Email** | €0 | SendGrid free tier (100/day) |
| **Backup Storage** | €0-5/month | Optional: Backblaze B2 (10GB free) |
| **Total** | **€7-12/month** | 🎉 |

### If You Scaled to Cloud (for comparison):

| Service | Cost | Notes |
|---------|------|-------|
| AWS/GCP | €100-300/month | Infrastructure |
| Monitoring | €0-50/month | DataDog/New Relic |
| Email | €15+/month | SendGrid Pro |
| CDN | €10-50/month | CloudFront |
| **Total** | **€125-400+/month** | 😱 |

**Your savings: €115-390/month** (€1,380-€4,680/year) 💰

---

## 12. Limitations & Trade-offs

### What You're Giving Up (vs. Enterprise Architecture):

| Feature | Enterprise | Budget VPS | Impact for 1-20 Users |
|---------|-----------|------------|----------------------|
| **High Availability** | Multi-region, auto-failover | Single server | ⚠️ Downtime during VPS issues |
| **Auto-Scaling** | Scales to millions | Fixed capacity | ✅ Not needed for 20 users |
| **CDN** | Global edge caching | Direct from VPS | ⚠️ Slower for international users |
| **Elasticsearch** | Full-text search | PostgreSQL FTS | ✅ Good enough for small dataset |
| **Message Queue** | RabbitMQ/SQS | Redis-based jobs | ✅ Sufficient for low volume |
| **Microservices** | Independent scaling | Monolithic | ✅ Easier to maintain |
| **Real-time Collaboration** | WebSocket cluster | Single server WS | ✅ Works fine for 20 users |
| **Backup** | Automated multi-region | Manual scripts | ⚠️ Requires discipline |

### What You're Keeping:

✅ **All core features** (documents, signatures, templates, CPQ, forms, payments)
✅ **Glassmorphism UI** (it's just CSS!)
✅ **Security** (SSL, authentication, authorization)
✅ **API** (all endpoints work the same)
✅ **E-signature compliance** (audit trails, certificates)

---

## 13. Recommended Feature Priority

Since you're building for internal use, consider this phased approach:

### Phase 1: Core MVP (Months 1-2)
- ✅ User authentication
- ✅ Document creation from templates
- ✅ E-signature workflow
- ✅ PDF generation
- ✅ Email notifications
- ✅ Basic dashboard

### Phase 2: Team Features (Month 3)
- ✅ Workspace management
- ✅ User roles & permissions
- ✅ Template library
- ✅ Document history

### Phase 3: Business Logic (Months 4-5)
- ✅ Pricing tables & CPQ
- ✅ Approval workflows
- ✅ Forms
- ✅ Payment integration

### Phase 4: Polish (Month 6)
- ✅ Analytics
- ✅ Advanced fields
- ✅ Document bundling
- ✅ Branding customization

---

## 14. Developer Experience

### Local Development Setup

Developers can run the entire stack locally with Docker Compose:

```bash
# Clone repo
git clone https://github.com/yourcompany/pandadoc.git
cd pandadoc

# Copy environment
cp .env.example .env

# Start development environment
docker-compose -f docker-compose.dev.yml up

# Frontend: http://localhost:3000
# API: http://localhost:3001
# Database: localhost:5432
```

### Hot Reloading

```yaml
# docker-compose.dev.yml (development)
services:
  api:
    build:
      context: ./backend
      target: development
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run start:dev  # NestJS hot reload
    environment:
      NODE_ENV: development

  frontend:
    build:
      context: ./frontend
    volumes:
      - ./frontend:/app
      - /app/node_modules
      - /app/.next
    command: npm run dev  # Next.js hot reload
    ports:
      - "3000:3000"
```

---

## 15. Deployment Commands

### Quick Reference

```bash
# Deploy new version
cd /var/www/pandadoc
git pull origin main
docker-compose build
docker-compose up -d

# View logs
docker-compose logs -f api

# Restart services
docker-compose restart

# Database migrations
docker-compose exec api npm run migration:run

# Backup now
/usr/local/bin/backup-pandadoc.sh

# Check service status
docker-compose ps

# Check resource usage
docker stats

# Clean up old images (free disk space)
docker system prune -a --volumes
```

---

## Conclusion

**Yes, you can absolutely run this on a 6€/month STRATO VPS for 1-20 internal users!** 🎉

### Key Points:

1. ✅ **Monolithic architecture** is perfect for your use case
2. ✅ **All features preserved**, just simpler implementation
3. ✅ **Docker Compose** makes deployment easy
4. ✅ **Glassmorphism design** works regardless of infrastructure
5. ✅ **Can scale later** if you grow beyond 20 users

### Your Advantages:

- **Cost-effective**: Save €1,300+/year vs. cloud
- **Simple**: One VPS, one Docker Compose file
- **Maintainable**: No complex orchestration
- **Sufficient**: More than enough for 20 users
- **Professional**: Same UX as enterprise solution

### Next Steps:

1. ✅ Use this budget-optimized architecture
2. Start with Phase 1 features (MVP)
3. Deploy on your STRATO VPS
4. Monitor usage and performance
5. Scale only when needed (probably never for 20 users)

**Bottom line**: The expensive AWS architecture is overkill for your needs. This simplified setup will work great! 🚀
