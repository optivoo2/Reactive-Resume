# 🚀 Production Deployment Guide - Reactive Resume

## 📋 **Quick Start Checklist**

- [ ] Server with Node.js 22.13.1+ installed
- [ ] PostgreSQL database set up
- [ ] Domain name configured
- [ ] SSL certificate ready
- [ ] Stripe account with live keys
- [ ] Email service configured

---

## 🔧 **Step-by-Step Deployment**

### **1. Server Setup**

#### Minimum Requirements:

- **CPU**: 2 vCPUs
- **RAM**: 4GB
- **Storage**: 20GB SSD
- **OS**: Ubuntu 20.04+ / CentOS 8+ / Debian 11+

#### Install Dependencies:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install pnpm
curl -fsSL https://get.pnpm.io/install.sh | sh -

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install nginx (reverse proxy)
sudo apt install nginx -y

# Install certbot (SSL certificates)
sudo apt install certbot python3-certbot-nginx -y
```

### **2. Database Configuration**

```bash
# Create database and user
sudo -u postgres psql
```

```sql
-- In PostgreSQL shell:
CREATE DATABASE reactive_resume_prod;
CREATE USER reactive_user WITH ENCRYPTED PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE reactive_resume_prod TO reactive_user;
\q
```

### **3. Application Deployment**

```bash
# Clone repository
git clone https://github.com/AmruthPillai/Reactive-Resume.git
cd Reactive-Resume

# Switch to production branch if needed
git checkout main  # or your production branch

# Copy environment template
cp PRODUCTION_ENV_TEMPLATE.md .env

# Edit environment variables (CRITICAL!)
nano .env
```

**🔴 IMPORTANT**: Update the `.env` file with your actual values:

- Database URL
- Stripe live keys
- Domain URLs
- Email configuration
- Secrets (generate with `openssl rand -hex 32`)

```bash
# Run production deployment script
./scripts/production-deploy.sh
```

### **4. Process Management with PM2**

```bash
# Install PM2
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'reactive-resume',
    script: 'dist/apps/server/main.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
EOF

# Create logs directory
mkdir -p logs

# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### **5. Nginx Configuration**

```bash
# Create nginx configuration
sudo cat > /etc/nginx/sites-available/reactive-resume << 'EOF'
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check endpoint
    location /api/health {
        proxy_pass http://localhost:3000/api/health;
        access_log off;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/reactive-resume /etc/nginx/sites-enabled/

# Test nginx configuration
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

### **6. SSL Certificate**

```bash
# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Test SSL renewal
sudo certbot renew --dry-run
```

### **7. Stripe Webhook Configuration**

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Set URL: `https://your-domain.com/api/stripe/webhook`
4. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy webhook secret to your `.env` file

---

## 🔍 **Health Monitoring**

### **Application Health Checks**

```bash
# Check application status
curl https://your-domain.com/api/health

# Check database connectivity
curl https://your-domain.com/api/health/database

# Check Stripe configuration
curl https://your-domain.com/api/health/stripe
```

### **System Monitoring**

```bash
# PM2 monitoring
pm2 status
pm2 logs
pm2 monit

# System resources
htop
df -h
free -h

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

## 🚨 **Troubleshooting**

### **Common Issues**

#### Application won't start:

```bash
# Check environment variables
pm2 logs reactive-resume

# Verify database connection
psql $DATABASE_URL -c "SELECT 1;"

# Check Node.js version
node --version  # Should be 22.13.1+
```

#### Build failures:

```bash
# Clear cache and rebuild
rm -rf node_modules dist
pnpm install
pnpm build
```

#### Payment issues:

```bash
# Test Stripe configuration
curl -X POST https://your-domain.com/api/stripe/config \
  -H "Content-Type: application/json"

# Check webhook delivery in Stripe Dashboard
```

### **Performance Optimization**

#### Database:

```sql
-- Create indexes for better performance
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_resumes_user_id ON resumes(user_id);
CREATE INDEX CONCURRENTLY idx_payments_user_id ON payments(user_id);
```

#### Application:

```bash
# Enable Redis for session storage (optional)
sudo apt install redis-server -y

# Configure connection pooling in DATABASE_URL
# Example: postgresql://user:pass@host:5432/db?connection_limit=20
```

---

## 📊 **Monitoring & Alerts**

### **Set up Uptime Monitoring**

1. **UptimeRobot** (Free): Monitor `/api/health` endpoint
2. **Pingdom**: Advanced monitoring
3. **DataDog**: Full application monitoring

### **Log Aggregation**

```bash
# Install Logrotate for log management
sudo cat > /etc/logrotate.d/reactive-resume << 'EOF'
/home/ubuntu/Reactive-Resume/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    copytruncate
}
EOF
```

---

## 🔄 **Updates & Maintenance**

### **Application Updates**

```bash
# Create update script
cat > update.sh << 'EOF'
#!/bin/bash
set -e

echo "🔄 Updating Reactive Resume..."

# Backup database
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Pull latest code
git pull origin main

# Install dependencies
pnpm install --frozen-lockfile

# Run migrations
pnpm prisma:migrate

# Build application
pnpm build

# Restart application
pm2 restart reactive-resume

echo "✅ Update completed!"
EOF

chmod +x update.sh
```

### **Database Backups**

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/ubuntu/backups"
mkdir -p $BACKUP_DIR

# Database backup
pg_dump $DATABASE_URL | gzip > $BACKUP_DIR/db_backup_$(date +%Y%m%d_%H%M%S).sql.gz

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "✅ Backup completed"
EOF

chmod +x backup.sh

# Add to crontab for daily backups
(crontab -l 2>/dev/null; echo "0 2 * * * /home/ubuntu/Reactive-Resume/backup.sh") | crontab -
```

---

## 🎯 **Success Criteria**

Your deployment is successful when:

- [ ] Application responds to `https://your-domain.com`
- [ ] Health checks pass: `/api/health`
- [ ] User registration works
- [ ] Resume creation functions
- [ ] Stripe payments process correctly
- [ ] Email notifications send
- [ ] SSL certificate is valid
- [ ] Performance is acceptable (< 3s page loads)

---

## 🆘 **Support**

For deployment issues:

1. Check the logs: `pm2 logs reactive-resume`
2. Verify environment variables
3. Test database connectivity
4. Review nginx configuration
5. Check Stripe webhook delivery

**Remember**: Always test in a staging environment first!

---

## 🎉 **Congratulations!**

You now have a production-ready Reactive Resume deployment optimized for the Brazilian market with:

- ✅ Secure HTTPS
- ✅ Payment processing (Stripe)
- ✅ LGPD compliance
- ✅ Portuguese localization
- ✅ Robust monitoring
- ✅ Automated backups

**Ready to serve Brazilian users! 🇧🇷**
