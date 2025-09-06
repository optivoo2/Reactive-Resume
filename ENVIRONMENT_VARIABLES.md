# 🔧 Environment Variables Configuration

## ✅ Production-Ready Environment Setup

Copy these environment variables to your `.env` file and fill in your actual values:

```bash
# Reactive Resume - Environment Configuration
# Copy to .env and fill in your actual values

#
# General Configuration
#
NODE_ENV=production
PORT=3000

# URLs (Update these for your deployment)
PUBLIC_URL=https://yourdomain.com
STORAGE_URL=https://storage.yourdomain.com

#
# Database Configuration
#
DATABASE_URL=postgresql://username:password@localhost:5432/reactive_resume

#
# Authentication Secrets (Generate secure random strings)
#
ACCESS_TOKEN_SECRET=your-super-secret-access-token-key-here
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key-here

#
# Browser/PDF Generation
#
CHROME_TOKEN=your-chrome-token
CHROME_URL=http://localhost:8080
CHROME_IGNORE_HTTPS_ERRORS=false

#
# Email Configuration (Required for production)
#
MAIL_FROM=noreply@yourdomain.com
SMTP_URL=smtps://username:password@smtp.gmail.com:465

#
# File Storage (MinIO/S3 Compatible)
#
STORAGE_ENDPOINT=localhost
STORAGE_PORT=9000
STORAGE_REGION=us-east-1
STORAGE_BUCKET=reactive-resume
STORAGE_ACCESS_KEY=your-access-key
STORAGE_SECRET_KEY=your-secret-key
STORAGE_USE_SSL=true
STORAGE_SKIP_BUCKET_CHECK=false

#
# ✅ STRIPE PAYMENT CONFIGURATION (Required)
#
# Get these from https://dashboard.stripe.com/developers/api-keys
STRIPE_SECRET_KEY=sk_live_your_live_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_live_your_live_stripe_publishable_key_here

# Webhook secret from Stripe Dashboard -> Webhooks -> Add endpoint
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

#
# OAuth Providers (Optional)
#
# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=https://yourdomain.com/auth/callback/github

# Google OAuth  
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/auth/callback/google

#
# Feature Flags
#
DISABLE_SIGNUPS=false
DISABLE_EMAIL_AUTH=false
```

## 🚀 Development Environment

For development, use test keys:

```bash
NODE_ENV=development
PUBLIC_URL=http://localhost:5173
STORAGE_URL=http://localhost:9000

# Stripe Test Keys
STRIPE_SECRET_KEY=sk_test_your_test_key_here  
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_test_webhook_secret_here
```

## 📋 Required Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ Yes | PostgreSQL connection string |
| `ACCESS_TOKEN_SECRET` | ✅ Yes | JWT access token secret |
| `REFRESH_TOKEN_SECRET` | ✅ Yes | JWT refresh token secret |
| `STRIPE_SECRET_KEY` | ✅ Yes | Stripe secret key (sk_live_... or sk_test_...) |
| `STRIPE_PUBLISHABLE_KEY` | ✅ Yes | Stripe publishable key (pk_live_... or pk_test_...) |
| `STRIPE_WEBHOOK_SECRET` | ✅ Yes | Stripe webhook endpoint secret |
| `PUBLIC_URL` | ✅ Yes | Your application's public URL |
| `STORAGE_URL` | ✅ Yes | File storage endpoint URL |

## 🔒 Security Best Practices

### 1. Generate Strong Secrets
```bash
# Generate random secrets (32+ characters)
openssl rand -hex 32  # For ACCESS_TOKEN_SECRET
openssl rand -hex 32  # For REFRESH_TOKEN_SECRET
```

### 2. Stripe Configuration
1. **Development**: Use test keys (`sk_test_...` and `pk_test_...`)
2. **Production**: Use live keys (`sk_live_...` and `pk_live_...`)
3. **Webhook Setup**:
   - URL: `https://yourdomain.com/api/stripe/webhook`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`

### 3. Database Security
- Use SSL connections in production
- Create dedicated database user with minimal permissions
- Enable connection pooling

### 4. HTTPS Requirements
- All URLs must use HTTPS in production
- Configure SSL certificates properly
- Set up automatic renewal

## 🧪 Testing Your Configuration

### Test Stripe Integration
```bash
# Install Stripe CLI
npm install -g stripe-cli

# Login to Stripe
stripe login

# Test webhook locally
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Test Database Connection
```bash
# Test PostgreSQL connection
psql $DATABASE_URL -c "SELECT 1;"
```

### Test File Storage
```bash
# Test MinIO/S3 connection
curl -I $STORAGE_URL/health
```

## 🚨 Production Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use HTTPS for all URLs
- [ ] Configure SSL certificates
- [ ] Set strong random secrets
- [ ] Use live Stripe keys
- [ ] Set up webhook endpoint
- [ ] Configure SMTP for emails
- [ ] Enable monitoring
- [ ] Set up backups
- [ ] Remove unused OAuth providers
- [ ] Test payment flow end-to-end

## 📞 Support

If you encounter issues with environment configuration:
1. Check the logs for specific error messages
2. Verify all required variables are set
3. Test connections individually
4. Consult the deployment documentation
