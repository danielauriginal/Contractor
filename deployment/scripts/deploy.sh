#!/bin/bash
# ==============================================
# Deployment Script for PandaDoc Clone
# ==============================================
# Deploy or update the application on production VPS

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
APP_DIR="/var/www/pandadoc"
BACKUP_DIR="/var/backups/pandadoc"
LOG_FILE="/var/log/pandadoc/deploy.log"

# Functions
log() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    error "Please run as root"
fi

# Check if in correct directory
if [ ! -f "$APP_DIR/docker-compose.yml" ]; then
    error "docker-compose.yml not found in $APP_DIR"
fi

cd "$APP_DIR"

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}PandaDoc Clone - Deployment${NC}"
echo -e "${BLUE}======================================${NC}"

# Backup before deployment
log "Creating pre-deployment backup..."
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p "$BACKUP_DIR"

# Backup database
log "Backing up database..."
docker-compose exec -T postgres pg_dump -U pandadoc_user pandadoc | gzip > "$BACKUP_DIR/pre-deploy-db_$DATE.sql.gz" || warning "Database backup failed"

# Backup storage
log "Backing up storage files..."
tar -czf "$BACKUP_DIR/pre-deploy-storage_$DATE.tar.gz" storage 2>/dev/null || warning "Storage backup failed"

# Pull latest code
log "Pulling latest code from repository..."
if [ -d ".git" ]; then
    git fetch origin
    CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
    git pull origin "$CURRENT_BRANCH"
else
    warning "Not a git repository, skipping pull"
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    error ".env file not found! Copy from .env.example and configure"
fi

# Build images
log "Building Docker images..."
docker-compose build --no-cache

# Stop services gracefully
log "Stopping current services..."
docker-compose down

# Start database first
log "Starting database..."
docker-compose up -d postgres redis

# Wait for database to be ready
log "Waiting for database to be ready..."
sleep 10

# Run database migrations
log "Running database migrations..."
docker-compose run --rm api npm run migration:run || warning "Migrations failed or not available"

# Start all services
log "Starting all services..."
docker-compose up -d

# Wait for services to be healthy
log "Waiting for services to start..."
sleep 15

# Check service health
log "Checking service health..."
RETRIES=0
MAX_RETRIES=30

while [ $RETRIES -lt $MAX_RETRIES ]; do
    if curl -f -s http://localhost/health > /dev/null 2>&1; then
        log "Application is healthy!"
        break
    fi
    RETRIES=$((RETRIES + 1))
    echo -n "."
    sleep 2
done

if [ $RETRIES -eq $MAX_RETRIES ]; then
    error "Application failed to start. Check logs: docker-compose logs"
fi

# Clean up old Docker images
log "Cleaning up old Docker images..."
docker system prune -f

# Display status
echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}Deployment Successful!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${BLUE}Service Status:${NC}"
docker-compose ps

echo ""
echo -e "${BLUE}Resource Usage:${NC}"
docker stats --no-stream

echo ""
echo -e "${BLUE}Recent Logs:${NC}"
docker-compose logs --tail=20

echo ""
echo -e "${YELLOW}Commands:${NC}"
echo "  View logs:    docker-compose logs -f"
echo "  Restart:      docker-compose restart"
echo "  Stop:         docker-compose down"
echo "  Shell (API):  docker-compose exec api sh"
echo "  Shell (DB):   docker-compose exec postgres psql -U pandadoc_user -d pandadoc"
echo ""
echo -e "${GREEN}Deployment completed at $(date)${NC}"
