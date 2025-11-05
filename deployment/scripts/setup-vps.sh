#!/bin/bash
# ==============================================
# VPS Setup Script for PandaDoc Clone
# ==============================================
# This script sets up a fresh STRATO VPS for production deployment
# Run as root: bash setup-vps.sh

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}PandaDoc Clone - VPS Setup${NC}"
echo -e "${GREEN}======================================${NC}"

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}Please run as root (or use sudo)${NC}"
    exit 1
fi

# Update system
echo -e "\n${YELLOW}[1/10] Updating system packages...${NC}"
apt update && apt upgrade -y

# Install required packages
echo -e "\n${YELLOW}[2/10] Installing required packages...${NC}"
apt install -y \
    curl \
    wget \
    git \
    ufw \
    fail2ban \
    unattended-upgrades \
    certbot \
    python3-certbot-nginx

# Install Docker
echo -e "\n${YELLOW}[3/10] Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | sh
    systemctl start docker
    systemctl enable docker
    echo -e "${GREEN}Docker installed successfully${NC}"
else
    echo -e "${GREEN}Docker already installed${NC}"
fi

# Install Docker Compose
echo -e "\n${YELLOW}[4/10] Installing Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null; then
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo -e "${GREEN}Docker Compose installed successfully${NC}"
else
    echo -e "${GREEN}Docker Compose already installed${NC}"
fi

# Configure firewall
echo -e "\n${YELLOW}[5/10] Configuring firewall (UFW)...${NC}"
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp   # SSH
ufw allow 80/tcp   # HTTP
ufw allow 443/tcp  # HTTPS
ufw --force enable
echo -e "${GREEN}Firewall configured${NC}"

# Configure fail2ban
echo -e "\n${YELLOW}[6/10] Configuring fail2ban...${NC}"
systemctl enable fail2ban
systemctl start fail2ban
echo -e "${GREEN}Fail2ban configured${NC}"

# Enable automatic security updates
echo -e "\n${YELLOW}[7/10] Enabling automatic security updates...${NC}"
dpkg-reconfigure -plow unattended-upgrades

# Create application directory
echo -e "\n${YELLOW}[8/10] Creating application directory...${NC}"
mkdir -p /var/www/pandadoc
mkdir -p /var/backups/pandadoc
mkdir -p /var/log/pandadoc

# Set up Docker log rotation
echo -e "\n${YELLOW}[9/10] Configuring Docker log rotation...${NC}"
cat > /etc/docker/daemon.json <<EOF
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
EOF
systemctl restart docker

# Create monitoring script
echo -e "\n${YELLOW}[10/10] Creating monitoring scripts...${NC}"
cat > /usr/local/bin/check-pandadoc.sh <<'SCRIPT'
#!/bin/bash
# Health monitoring script

cd /var/www/pandadoc || exit 1

# Check if services are running
if ! docker-compose ps | grep -q "Up"; then
    echo "[$(date)] Services down! Restarting..." >> /var/log/pandadoc/monitor.log
    docker-compose restart
fi

# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -gt 80 ]; then
    echo "[$(date)] Warning: Disk usage at ${DISK_USAGE}%" >> /var/log/pandadoc/monitor.log
fi

# Check memory
FREE_MEM=$(free -m | awk 'NR==2{printf "%.0f", $7*100/$2}')
if [ "$FREE_MEM" -lt 20 ]; then
    echo "[$(date)] Warning: Low memory (only ${FREE_MEM}% free)" >> /var/log/pandadoc/monitor.log
fi
SCRIPT

chmod +x /usr/local/bin/check-pandadoc.sh

# Create backup script
cat > /usr/local/bin/backup-pandadoc.sh <<'SCRIPT'
#!/bin/bash
# Backup script for database and files

BACKUP_DIR=/var/backups/pandadoc
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup PostgreSQL database
cd /var/www/pandadoc || exit 1
docker-compose exec -T postgres pg_dump -U pandadoc_user pandadoc | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup storage files
tar -czf $BACKUP_DIR/storage_$DATE.tar.gz /var/www/pandadoc/storage 2>/dev/null

# Keep only last 30 days of backups
find $BACKUP_DIR -type f -mtime +30 -delete

echo "[$(date)] Backup completed: $DATE" >> /var/log/pandadoc/backup.log
SCRIPT

chmod +x /usr/local/bin/backup-pandadoc.sh

# Set up cron jobs
echo -e "\n${YELLOW}Setting up cron jobs...${NC}"
(crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/check-pandadoc.sh") | crontab -
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/backup-pandadoc.sh") | crontab -
(crontab -l 2>/dev/null; echo "0 3 * * * certbot renew --quiet --post-hook 'cd /var/www/pandadoc && docker-compose restart nginx'") | crontab -

echo -e "\n${GREEN}======================================${NC}"
echo -e "${GREEN}VPS Setup Complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Clone your repository to /var/www/pandadoc"
echo "2. Configure SSL certificates (see scripts/setup-ssl.sh)"
echo "3. Create .env file from .env.example"
echo "4. Run: cd /var/www/pandadoc && docker-compose up -d"
echo ""
echo -e "${GREEN}System Information:${NC}"
echo "- Docker version: $(docker --version)"
echo "- Docker Compose version: $(docker-compose --version)"
echo "- Application directory: /var/www/pandadoc"
echo "- Backup directory: /var/backups/pandadoc"
echo "- Log directory: /var/log/pandadoc"
echo ""
echo -e "${YELLOW}Cron jobs configured:${NC}"
echo "- Health check: Every 5 minutes"
echo "- Backup: Daily at 2 AM"
echo "- SSL renewal: Daily at 3 AM"
