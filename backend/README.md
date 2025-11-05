# PandaDoc Clone - Backend API

NestJS-based REST API for document management and e-signature platform.

## Setup

```bash
# Install dependencies
npm install

# Set up environment
cp ../deployment/.env.example ../deployment/.env
# Configure DATABASE_URL, REDIS_URL, JWT_SECRET, etc.

# Run migrations
npm run migration:run

# Start development server
npm run start:dev
```

## Development

```bash
# Start with hot reload
npm run start:dev

# Run tests
npm run test

# Run linter
npm run lint
```

## Database Migrations

```bash
# Generate migration from entity changes
npm run migration:generate -- src/database/migrations/MigrationName

# Create empty migration
npm run migration:create -- src/database/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Show migrations status
npm run migration:show
```

## Project Structure

```
src/
├── config/              # Configuration files
├── database/            # Migrations and seeds
├── modules/             # Feature modules
│   ├── auth/            # Authentication
│   ├── users/           # User management
│   ├── documents/       # Documents
│   ├── templates/       # Templates
│   ├── signatures/      # E-signatures
│   ├── forms/           # Forms
│   ├── cpq/             # CPQ
│   ├── approvals/       # Approvals
│   ├── payments/        # Payments
│   ├── webhooks/        # Webhooks
│   ├── integrations/    # Integrations
│   ├── analytics/       # Analytics
│   ├── notifications/   # Notifications
│   ├── files/           # File management
│   └── health/          # Health checks
├── common/              # Shared utilities
│   ├── decorators/
│   ├── guards/
│   ├── interceptors/
│   └── pipes/
├── app.module.ts        # Root module
└── main.ts              # Entry point
```

## API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:3001/api-docs
- **Health Check**: http://localhost:3001/api/health

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Building for Production

```bash
# Build
npm run build

# Start production server
npm run start:prod
```

## Module Implementation Status

- [x] Health module
- [x] Auth module (structure)
- [x] Users module (structure)
- [ ] Documents module (TODO)
- [ ] Templates module (TODO)
- [ ] Signatures module (TODO)
- [ ] Forms module (TODO)
- [ ] CPQ module (TODO)
- [ ] Approvals module (TODO)
- [ ] Payments module (TODO)
- [ ] Webhooks module (TODO)
- [ ] Integrations module (TODO)
- [ ] Analytics module (TODO)
- [ ] Notifications module (TODO)
- [ ] Files module (TODO)

## Next Steps

1. Implement service logic for each module
2. Add DTOs and validators
3. Create controllers
4. Write unit and integration tests
5. Add guards and decorators
6. Implement webhooks
7. Add rate limiting per endpoint
