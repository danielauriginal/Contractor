# Project Structure

Complete directory structure for the PandaDoc Clone application.

---

## 📁 Root Directory Structure

```
pandadoc-clone/
├── backend/                    # NestJS API (Node.js backend)
├── frontend/                   # Next.js App (React frontend)
├── deployment/                 # Docker & deployment configs
├── docs/                       # Documentation
├── .gitignore
└── README.md
```

---

## 🔧 Backend Structure (NestJS)

```
backend/
├── src/
│   ├── main.ts                           # Application entry point
│   ├── app.module.ts                     # Root module
│   │
│   ├── auth/                             # Authentication module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── local.strategy.ts
│   │   │   └── saml.strategy.ts
│   │   └── guards/
│   │       ├── jwt-auth.guard.ts
│   │       └── roles.guard.ts
│   │
│   ├── users/                            # User management
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── entities/
│   │   │   ├── user.entity.ts
│   │   │   └── workspace.entity.ts
│   │   └── dto/
│   │       ├── create-user.dto.ts
│   │       └── update-user.dto.ts
│   │
│   ├── documents/                        # Document management
│   │   ├── documents.module.ts
│   │   ├── documents.controller.ts
│   │   ├── documents.service.ts
│   │   ├── entities/
│   │   │   ├── document.entity.ts
│   │   │   ├── document-recipient.entity.ts
│   │   │   └── document-version.entity.ts
│   │   └── dto/
│   │
│   ├── templates/                        # Template management
│   │   ├── templates.module.ts
│   │   ├── templates.controller.ts
│   │   ├── templates.service.ts
│   │   └── entities/
│   │
│   ├── signatures/                       # E-signature functionality
│   │   ├── signatures.module.ts
│   │   ├── signatures.controller.ts
│   │   ├── signatures.service.ts
│   │   └── entities/
│   │       ├── signature.entity.ts
│   │       └── signature-certificate.entity.ts
│   │
│   ├── cpq/                              # CPQ (Catalog, Pricing, Quotes)
│   │   ├── cpq.module.ts
│   │   ├── products/
│   │   │   ├── products.controller.ts
│   │   │   └── products.service.ts
│   │   ├── pricing-tables/
│   │   └── quotes/
│   │
│   ├── forms/                            # Forms functionality
│   │   ├── forms.module.ts
│   │   ├── forms.controller.ts
│   │   ├── forms.service.ts
│   │   └── entities/
│   │
│   ├── approvals/                        # Approval workflows
│   │   ├── approvals.module.ts
│   │   ├── approvals.controller.ts
│   │   ├── approvals.service.ts
│   │   └── entities/
│   │
│   ├── payments/                         # Payment processing
│   │   ├── payments.module.ts
│   │   ├── payments.controller.ts
│   │   ├── payments.service.ts
│   │   ├── gateways/
│   │   │   ├── stripe.service.ts
│   │   │   ├── paypal.service.ts
│   │   │   └── square.service.ts
│   │   └── entities/
│   │
│   ├── integrations/                     # External integrations
│   │   ├── integrations.module.ts
│   │   ├── crm/
│   │   │   ├── salesforce.service.ts
│   │   │   ├── hubspot.service.ts
│   │   │   └── pipedrive.service.ts
│   │   └── storage/
│   │       ├── google-drive.service.ts
│   │       ├── dropbox.service.ts
│   │       └── onedrive.service.ts
│   │
│   ├── webhooks/                         # Webhook management
│   │   ├── webhooks.module.ts
│   │   ├── webhooks.controller.ts
│   │   ├── webhooks.service.ts
│   │   └── entities/
│   │
│   ├── analytics/                        # Analytics & reporting
│   │   ├── analytics.module.ts
│   │   ├── analytics.controller.ts
│   │   └── analytics.service.ts
│   │
│   ├── notifications/                    # Email/SMS notifications
│   │   ├── notifications.module.ts
│   │   ├── email/
│   │   │   ├── email.service.ts
│   │   │   └── templates/
│   │   └── sms/
│   │       └── sms.service.ts
│   │
│   ├── files/                            # File storage & management
│   │   ├── files.module.ts
│   │   ├── files.controller.ts
│   │   ├── files.service.ts
│   │   └── pdf/
│   │       ├── pdf.service.ts
│   │       └── pdf-generator.ts
│   │
│   ├── common/                           # Shared utilities
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── pipes/
│   │   └── utils/
│   │
│   └── database/                         # Database config & migrations
│       ├── database.module.ts
│       ├── migrations/
│       └── seeds/
│
├── test/                                 # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── Dockerfile                            # Backend Docker config
├── package.json
├── tsconfig.json
├── nest-cli.json
└── .env.example
```

---

## 🎨 Frontend Structure (Next.js)

```
frontend/
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── layout.tsx                    # Root layout
│   │   ├── page.tsx                      # Home page
│   │   ├── (auth)/                       # Auth group
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── reset-password/
│   │   ├── dashboard/                    # Dashboard
│   │   │   ├── page.tsx
│   │   │   └── layout.tsx
│   │   ├── documents/                    # Documents
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx
│   │   │   │   └── edit/page.tsx
│   │   │   └── new/page.tsx
│   │   ├── templates/                    # Templates
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   ├── forms/                        # Forms
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   └── f/[publicId]/            # Public form URLs
│   │   ├── analytics/                    # Analytics
│   │   ├── settings/                     # Settings
│   │   │   ├── workspace/
│   │   │   ├── users/
│   │   │   ├── integrations/
│   │   │   └── billing/
│   │   └── api/                          # API routes (BFF pattern)
│   │
│   ├── components/                       # React components
│   │   ├── ui/                           # UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── ...
│   │   ├── layout/                       # Layout components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── documents/                    # Document components
│   │   │   ├── DocumentEditor.tsx
│   │   │   ├── DocumentList.tsx
│   │   │   ├── DocumentViewer.tsx
│   │   │   └── FieldComponents/
│   │   ├── templates/                    # Template components
│   │   │   ├── TemplateBuilder.tsx
│   │   │   └── TemplatePreview.tsx
│   │   ├── forms/                        # Form components
│   │   │   ├── FormBuilder.tsx
│   │   │   └── FormRenderer.tsx
│   │   ├── signatures/                   # Signature components
│   │   │   ├── SignaturePad.tsx
│   │   │   └── SigningInterface.tsx
│   │   └── analytics/                    # Analytics components
│   │       └── Dashboard.tsx
│   │
│   ├── lib/                              # Utilities & helpers
│   │   ├── api.ts                        # API client
│   │   ├── auth.ts                       # Auth helpers
│   │   ├── utils.ts                      # General utils
│   │   └── validators.ts                 # Form validators
│   │
│   ├── hooks/                            # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useDocuments.ts
│   │   └── useWebSocket.ts
│   │
│   ├── store/                            # State management (Zustand)
│   │   ├── authStore.ts
│   │   ├── documentStore.ts
│   │   └── uiStore.ts
│   │
│   ├── styles/                           # Styles
│   │   ├── globals.css
│   │   └── theme/
│   │       ├── colors.ts
│   │       ├── glassEffects.ts
│   │       └── muiTheme.ts
│   │
│   └── types/                            # TypeScript types
│       ├── document.ts
│       ├── user.ts
│       ├── template.ts
│       └── api.ts
│
├── public/                               # Static files
│   ├── images/
│   ├── fonts/
│   └── favicon.ico
│
├── Dockerfile                            # Frontend Docker config
├── next.config.js
├── package.json
├── tsconfig.json
└── .env.example
```

---

## 🚀 Deployment Structure

```
deployment/
├── docker-compose.yml                    # Production config
├── docker-compose.dev.yml                # Development config
├── Makefile                              # Quick commands
├── README.md                             # Full deployment guide
├── QUICKSTART.md                         # Quick start guide
├── .env.example                          # Environment template
│
├── backend/                              # Backend Docker configs
│   └── Dockerfile
│
├── frontend/                             # Frontend Docker configs
│   └── Dockerfile
│
├── nginx/                                # Nginx configuration
│   ├── nginx.conf                        # Main config
│   ├── ssl/                              # SSL certificates
│   └── logs/                             # Access/error logs
│
├── postgres/                             # PostgreSQL configuration
│   └── postgresql.conf                   # Performance tuning
│
├── scripts/                              # Deployment scripts
│   ├── setup-vps.sh                      # Initial VPS setup
│   ├── setup-ssl.sh                      # SSL certificate setup
│   └── deploy.sh                         # Deployment script
│
├── backups/                              # Database backups
│   ├── db_YYYYMMDD_HHMMSS.sql.gz
│   └── storage_YYYYMMDD_HHMMSS.tar.gz
│
├── storage/                              # File storage
│   ├── documents/                        # PDFs and docs
│   ├── uploads/                          # User uploads
│   └── temp/                             # Temporary files
│
└── logs/                                 # Application logs
    ├── api.log
    ├── nginx-access.log
    └── nginx-error.log
```

---

## 📚 Documentation Structure

```
docs/
├── pandadoc-clone-specification.md       # Full enterprise spec
├── budget-vps-architecture.md            # Budget VPS architecture
├── architecture-comparison.md            # Comparison guide
├── PROJECT-STRUCTURE.md                  # This file
│
├── api/                                  # API documentation
│   ├── authentication.md
│   ├── documents.md
│   ├── templates.md
│   ├── signatures.md
│   ├── cpq.md
│   ├── forms.md
│   ├── approvals.md
│   ├── payments.md
│   └── webhooks.md
│
├── guides/                               # User guides
│   ├── getting-started.md
│   ├── user-management.md
│   ├── document-workflows.md
│   └── integrations.md
│
└── development/                          # Developer docs
    ├── setup.md
    ├── architecture.md
    ├── database-schema.md
    ├── coding-standards.md
    └── contributing.md
```

---

## 🔑 Key Files Reference

### Configuration Files

| File | Purpose | Location |
|------|---------|----------|
| `.env` | Environment variables | `deployment/.env` |
| `docker-compose.yml` | Production Docker config | `deployment/` |
| `nginx.conf` | Reverse proxy config | `deployment/nginx/` |
| `postgresql.conf` | Database tuning | `deployment/postgres/` |

### Docker Files

| File | Purpose | Location |
|------|---------|----------|
| `backend/Dockerfile` | Backend image | `deployment/backend/` |
| `frontend/Dockerfile` | Frontend image | `deployment/frontend/` |

### Scripts

| File | Purpose | Location |
|------|---------|----------|
| `setup-vps.sh` | Initial VPS setup | `deployment/scripts/` |
| `setup-ssl.sh` | SSL certificates | `deployment/scripts/` |
| `deploy.sh` | Deploy application | `deployment/scripts/` |

### Documentation

| File | Purpose | Location |
|------|---------|----------|
| `README.md` | Deployment guide | `deployment/` |
| `QUICKSTART.md` | Quick start | `deployment/` |
| `pandadoc-clone-specification.md` | Full spec | Root |
| `budget-vps-architecture.md` | VPS architecture | Root |

---

## 📦 Data Volumes

### Docker Volumes (Persistent Data)

```
/var/lib/docker/volumes/
├── pandadoc_postgres_data/       # PostgreSQL database
├── pandadoc_redis_data/          # Redis cache
└── pandadoc_storage_data/        # Uploaded files
```

### Backup Locations

```
/var/backups/pandadoc/
├── db_20241201_020000.sql.gz
├── db_20241202_020000.sql.gz
├── storage_20241201_020000.tar.gz
└── storage_20241202_020000.tar.gz
```

---

## 🔐 Security Files

### SSL Certificates

```
/etc/letsencrypt/live/yourdomain.com/
├── fullchain.pem              # Certificate chain
├── privkey.pem                # Private key
├── cert.pem                   # Certificate only
└── chain.pem                  # Intermediate certs

# Copied to:
/var/www/pandadoc/deployment/nginx/ssl/
├── fullchain.pem
└── privkey.pem
```

### Environment & Secrets

```
deployment/.env                # Main environment file (chmod 600)
deployment/.env.example        # Template for .env
```

---

## 🧪 Test Structure

```
backend/test/
├── unit/                      # Unit tests
│   ├── auth/
│   ├── users/
│   ├── documents/
│   └── ...
│
├── integration/               # Integration tests
│   ├── api/
│   └── database/
│
└── e2e/                       # End-to-end tests
    ├── auth.e2e-spec.ts
    ├── documents.e2e-spec.ts
    └── ...

frontend/test/
├── components/                # Component tests
├── hooks/                     # Hook tests
└── integration/               # Integration tests
```

---

## 📊 Database Migrations

```
backend/src/database/migrations/
├── 001_create_users.ts
├── 002_create_workspaces.ts
├── 003_create_documents.ts
├── 004_create_templates.ts
├── 005_create_signatures.ts
├── 006_create_products.ts
├── 007_create_forms.ts
├── 008_create_approvals.ts
├── 009_create_payments.ts
└── 010_create_webhooks.ts
```

---

## 🌐 Public URLs Structure

```
https://yourdomain.com/
├── /                          # Homepage
├── /login                     # Login page
├── /register                  # Registration
├── /dashboard                 # User dashboard
├── /documents                 # Documents list
├── /documents/new             # Create document
├── /documents/{id}            # View document
├── /documents/{id}/edit       # Edit document
├── /templates                 # Templates
├── /forms                     # Forms list
├── /forms/f/{publicId}        # Public form URL
├── /sign/{token}              # Signing interface
├── /analytics                 # Analytics dashboard
├── /settings                  # Settings
│
└── /api                       # API endpoints
    ├── /auth
    ├── /users
    ├── /documents
    ├── /templates
    ├── /signatures
    ├── /forms
    ├── /payments
    └── /webhooks
```

---

## 🛠️ Development Workflow

```
1. Local Development
   └── docker-compose.dev.yml
       ├── PostgreSQL (localhost:5432)
       ├── Redis (localhost:6379)
       ├── API (localhost:3001)
       ├── Frontend (localhost:3000)
       ├── MailHog (localhost:8025)
       └── pgAdmin (localhost:5050)

2. Code → Git → VPS
   └── Git push
       └── SSH to VPS
           └── git pull
               └── make deploy
                   └── Production running!
```

---

## 📝 Important Paths Cheat Sheet

```bash
# Application
/var/www/pandadoc/

# Backups
/var/backups/pandadoc/

# Logs
/var/log/pandadoc/
/var/www/pandadoc/deployment/nginx/logs/

# SSL Certificates
/etc/letsencrypt/live/yourdomain.com/
/var/www/pandadoc/deployment/nginx/ssl/

# Docker Volumes
/var/lib/docker/volumes/

# Scripts
/usr/local/bin/backup-pandadoc.sh
/usr/local/bin/check-pandadoc.sh
```

---

This structure provides a clean, maintainable, and scalable foundation for your document management platform. Each directory has a clear purpose and follows best practices for both development and production environments.
