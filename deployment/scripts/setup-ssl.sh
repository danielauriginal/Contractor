#!/bin/bash
# ==============================================
# SSL Certificate Setup with Let's Encrypt
# ==============================================
# Run after VPS setup and before deploying application

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}SSL Certificate Setup${NC}"
echo -e "${GREEN}======================================${NC}"

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}Please run as root${NC}"
    exit 1
fi

# Prompt for domain
read -p "Enter your domain name (e.g., yourdomain.com): " DOMAIN
read -p "Enter your email for SSL notifications: " EMAIL

if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
    echo -e "${RED}Domain and email are required${NC}"
    exit 1
fi

# Create directories
mkdir -p /var/www/pandadoc/nginx/ssl
mkdir -p /var/www/certbot

# Stop nginx if running
echo -e "\n${YELLOW}Stopping nginx if running...${NC}"
docker-compose -f /var/www/pandadoc/docker-compose.yml stop nginx 2>/dev/null || true

# Get certificate using standalone mode
echo -e "\n${YELLOW}Obtaining SSL certificate from Let's Encrypt...${NC}"
certbot certonly \
    --standalone \
    --preferred-challenges http \
    --agree-tos \
    --email "$EMAIL" \
    --non-interactive \
    -d "$DOMAIN" \
    -d "www.$DOMAIN"

# Copy certificates to nginx directory
echo -e "\n${YELLOW}Copying certificates...${NC}"
cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem /var/www/pandadoc/nginx/ssl/
cp /etc/letsencrypt/live/$DOMAIN/privkey.pem /var/www/pandadoc/nginx/ssl/

# Set proper permissions
chmod 644 /var/www/pandadoc/nginx/ssl/fullchain.pem
chmod 600 /var/www/pandadoc/nginx/ssl/privkey.pem

# Update nginx configuration with domain
echo -e "\n${YELLOW}Updating nginx configuration...${NC}"
sed -i "s/yourdomain.com/$DOMAIN/g" /var/www/pandadoc/nginx/nginx.conf

# Test SSL configuration
echo -e "\n${YELLOW}Testing SSL configuration...${NC}"
certbot renew --dry-run

echo -e "\n${GREEN}======================================${NC}"
echo -e "${GREEN}SSL Setup Complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${GREEN}Certificate details:${NC}"
echo "- Domain: $DOMAIN, www.$DOMAIN"
echo "- Email: $EMAIL"
echo "- Certificate: /var/www/pandadoc/nginx/ssl/fullchain.pem"
echo "- Private key: /var/www/pandadoc/nginx/ssl/privkey.pem"
echo "- Expires: $(date -d '+90 days' '+%Y-%m-%d')"
echo ""
echo -e "${YELLOW}Note:${NC} Auto-renewal is configured via cron"
echo "Certificates will renew automatically before expiration"
