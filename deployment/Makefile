# ==============================================
# Makefile for PandaDoc Clone
# ==============================================
# Quick commands for common operations

.PHONY: help setup deploy start stop restart logs status backup restore clean

# Default target
help:
	@echo "=========================================="
	@echo "PandaDoc Clone - Available Commands"
	@echo "=========================================="
	@echo ""
	@echo "Setup & Deployment:"
	@echo "  make setup         - Initial VPS setup (run once)"
	@echo "  make setup-ssl     - Configure SSL certificates"
	@echo "  make deploy        - Deploy/update application"
	@echo ""
	@echo "Service Management:"
	@echo "  make start         - Start all services"
	@echo "  make stop          - Stop all services"
	@echo "  make restart       - Restart all services"
	@echo "  make status        - Show service status"
	@echo ""
	@echo "Logs & Monitoring:"
	@echo "  make logs          - View logs (all services)"
	@echo "  make logs-api      - View API logs"
	@echo "  make logs-nginx    - View Nginx logs"
	@echo "  make logs-db       - View database logs"
	@echo ""
	@echo "Database:"
	@echo "  make db-shell      - Open PostgreSQL shell"
	@echo "  make db-migrate    - Run database migrations"
	@echo "  make db-backup     - Backup database"
	@echo "  make db-restore    - Restore database from backup"
	@echo ""
	@echo "Maintenance:"
	@echo "  make backup        - Full backup (DB + files)"
	@echo "  make clean         - Clean up Docker resources"
	@echo "  make update        - Pull latest code and rebuild"
	@echo ""
	@echo "Development:"
	@echo "  make dev           - Start development environment"
	@echo "  make dev-logs      - View development logs"
	@echo ""

# Setup commands
setup:
	@echo "Running VPS setup..."
	@chmod +x scripts/*.sh
	@bash scripts/setup-vps.sh

setup-ssl:
	@echo "Setting up SSL certificates..."
	@bash scripts/setup-ssl.sh

# Deployment
deploy:
	@echo "Deploying application..."
	@bash scripts/deploy.sh

# Service management
start:
	@echo "Starting services..."
	@docker-compose up -d
	@echo "Services started. Run 'make logs' to view logs."

stop:
	@echo "Stopping services..."
	@docker-compose down
	@echo "Services stopped."

restart:
	@echo "Restarting services..."
	@docker-compose restart
	@echo "Services restarted."

status:
	@echo "Service Status:"
	@docker-compose ps
	@echo ""
	@echo "Resource Usage:"
	@docker stats --no-stream

# Logs
logs:
	@docker-compose logs -f

logs-api:
	@docker-compose logs -f api

logs-nginx:
	@docker-compose logs -f nginx

logs-db:
	@docker-compose logs -f postgres

# Database
db-shell:
	@docker-compose exec postgres psql -U pandadoc_user -d pandadoc

db-migrate:
	@echo "Running database migrations..."
	@docker-compose run --rm api npm run migration:run

db-backup:
	@echo "Backing up database..."
	@bash /usr/local/bin/backup-pandadoc.sh

db-restore:
	@echo "Available backups:"
	@ls -lh /var/backups/pandadoc/db_*.sql.gz
	@echo ""
	@read -p "Enter backup filename: " BACKUP; \
	gunzip -c /var/backups/pandadoc/$$BACKUP | docker-compose exec -T postgres psql -U pandadoc_user -d pandadoc

# Maintenance
backup:
	@echo "Creating full backup..."
	@bash /usr/local/bin/backup-pandadoc.sh
	@echo "Backup completed. Check /var/backups/pandadoc/"

clean:
	@echo "Cleaning up Docker resources..."
	@docker-compose down -v
	@docker system prune -f
	@echo "Cleanup completed."

update:
	@echo "Pulling latest code..."
	@git pull origin main
	@echo "Rebuilding images..."
	@docker-compose build --no-cache
	@echo "Restarting services..."
	@docker-compose up -d
	@echo "Update completed."

# Development
dev:
	@echo "Starting development environment..."
	@docker-compose -f docker-compose.dev.yml up -d
	@echo "Development environment started."
	@echo "Frontend: http://localhost:3000"
	@echo "API: http://localhost:3001"
	@echo "MailHog: http://localhost:8025"
	@echo "pgAdmin: http://localhost:5050"

dev-logs:
	@docker-compose -f docker-compose.dev.yml logs -f

# Quick access commands
shell-api:
	@docker-compose exec api sh

shell-nginx:
	@docker-compose exec nginx sh

shell-postgres:
	@docker-compose exec postgres sh

# Health check
health:
	@echo "Checking application health..."
	@curl -f http://localhost/health && echo "✓ Application is healthy" || echo "✗ Application is unhealthy"
	@curl -f http://localhost/api/health && echo "✓ API is healthy" || echo "✗ API is unhealthy"

# View configuration
config:
	@echo "Current Configuration:"
	@echo "====================="
	@docker-compose config

# Monitor
monitor:
	@watch -n 5 'docker stats --no-stream && echo "" && docker-compose ps'
