# Reactive Resume - Production Deployment Guide

## 🚀 Quick Deployment with Coolify

This project is ready for deployment with Coolify. Follow these steps:

### Prerequisites

- Coolify instance running on your VPS
- PostgreSQL database (can be created in Coolify)
- Domain name configured
- Stripe account with API keys

### Step 1: Fork/Clone to GitHub

1. Push this code to your GitHub repository
2. Ensure all sensitive data is in environment variables, not committed

### Step 2: Coolify Deployment

1. **Create New Project** in Coolify
2. **Connect Repository**: Link your GitHub repo
3. **Select Branch**: `main` or your production branch
4. **Build Configuration**:
   - Build Command: `pnpm build`
   - Start Command: `pnpm start`
   - Port: `3000`

### Step 3: Environment Variables

Configure these in Coolify Environment tab:

#### Required Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# Auth Secrets (generate with: openssl rand -base64 64)
ACCESS_TOKEN_SECRET=your_secret_here
REFRESH_TOKEN_SECRET=your_secret_here

# Stripe (PRODUCTION KEYS)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Chrome/PDF (generate with: openssl rand -hex 32)
CHROME_TOKEN=your_token_here
CHROME_URL=ws://chrome:8080

# Storage (MinIO/S3)
STORAGE_ACCESS_KEY=your_access_key
STORAGE_SECRET_KEY=your_secret_key
STORAGE_BUCKET=reactive-resume
STORAGE_ENDPOINT=your-domain.com
STORAGE_PORT=9000
STORAGE_USE_SSL=true

# URLs
PUBLIC_URL=https://your-domain.com
STORAGE_URL=https://your-domain.com:9000/reactive-resume

# Mail
MAIL_FROM=noreply@your-domain.com
SMTP_URL=smtp://user:pass@smtp.provider.com:587
```

#### Optional Variables
```bash
# Features
DISABLE_SIGNUPS=false
DISABLE_EMAIL_AUTH=false

# OAuth (if needed)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Step 4: Services Setup

#### Database Service
1. Create PostgreSQL service in Coolify
2. Note connection details for DATABASE_URL

#### Storage Service  
1. Create MinIO service in Coolify
2. Configure bucket and access keys
3. Set CORS policy for your domain

#### Chrome Service (for PDF generation)
1. Add browserless/chrome service
2. Configure with CHROME_TOKEN
3. Expose port 8080 internally

### Step 5: Stripe Configuration

1. **Webhook Setup**:
   - Go to Stripe Dashboard → Webhooks
   - Add endpoint: `https://your-domain.com/api/stripe/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy webhook secret to environment

2. **Test Integration**:
   ```bash
   curl https://your-domain.com/api/stripe/config
   curl https://your-domain.com/api/stripe/packages
   ```

### Step 6: Domain & SSL

1. Configure domain in Coolify
2. Enable SSL certificate (Let's Encrypt)
3. Update PUBLIC_URL and callback URLs

### Step 7: Health Checks

After deployment, verify:

- ✅ Application: `https://your-domain.com/api/health`
- ✅ Database: Check logs for successful connection
- ✅ Storage: Test file upload/download
- ✅ Stripe: Test payment flow
- ✅ PDF: Test resume export

## 🔧 Alternative Deployment Methods

### Docker Compose (Self-Hosted)
```bash
# Use provided docker-compose.production.yml
docker-compose -f docker-compose.production.yml up -d
```

### Manual VPS Deployment
```bash
# Install Node.js 22+
pnpm install --frozen-lockfile
pnpm build
pm2 start "pnpm start" --name reactive-resume
```

## 📊 Monitoring & Maintenance

### Health Endpoints
- `/api/health` - Application health
- `/api/stripe/config` - Stripe configuration
- `/api/stripe/packages` - Available packages

### Log Monitoring
- Application logs: Check Coolify logs tab
- Database logs: Monitor connection issues
- Stripe webhooks: Check delivery status

### Backup Strategy
- Database: Daily automated backups
- Storage: File replication/backup
- Code: Git repository backups

## 🚨 Security Checklist

- ✅ All secrets in environment variables
- ✅ Production Stripe keys configured
- ✅ HTTPS enabled with valid certificate
- ✅ Database connection encrypted
- ✅ CORS configured for your domain
- ✅ Rate limiting enabled
- ✅ Security headers configured

## 📞 Support

For deployment issues:
1. Check Coolify logs
2. Verify environment variables
3. Test individual services
4. Check network connectivity

---

**Production Ready**: This configuration has been tested and optimized for production use with the Brazilian market Stripe integration.