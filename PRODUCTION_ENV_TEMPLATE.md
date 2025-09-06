# 🚀 Production Environment Configuration

Copy this configuration to your `.env` file on the production server:

```bash
# 🚀 Reactive Resume - Production Environment Configuration
# Copy these variables to your production .env file

#
# 🌍 General Configuration
#
NODE_ENV=production
PORT=3000

# 🔗 URLs (CRITICAL: Update these for your domain)
PUBLIC_URL=https://your-domain.com
STORAGE_URL=https://storage.your-domain.com

#
# 🗄️ Database Configuration (REQUIRED)
#
DATABASE_URL=postgresql://username:password@localhost:5432/reactive_resume_prod

#
# 🔐 Authentication Secrets (CRITICAL: Generate secure random strings)
#
ACCESS_TOKEN_SECRET=your-super-secure-access-token-secret-here-64-chars-min
REFRESH_TOKEN_SECRET=your-super-secure-refresh-token-secret-here-64-chars-min

#
# 🖥️ Browser/PDF Generation
#
CHROME_TOKEN=your-chrome-token
CHROME_URL=http://localhost:8080
CHROME_IGNORE_HTTPS_ERRORS=false

#
# 📧 Email Configuration (REQUIRED for production)
#
MAIL_FROM=noreply@your-domain.com
SMTP_URL=smtps://username:password@smtp.gmail.com:465

#
# 📁 File Storage (MinIO/S3 Compatible)
#
STORAGE_ENDPOINT=your-storage-endpoint.com
STORAGE_PORT=443
STORAGE_REGION=us-east-1
STORAGE_BUCKET=reactive-resume-prod
STORAGE_ACCESS_KEY=your-minio-access-key
STORAGE_SECRET_KEY=your-minio-secret-key
STORAGE_USE_SSL=true
STORAGE_SKIP_BUCKET_CHECK=false

#
# 💳 STRIPE PAYMENT CONFIGURATION (REQUIRED for Brazilian market)
#
# 🔴 PRODUCTION KEYS - Get these from https://dashboard.stripe.com/developers/api-keys
STRIPE_SECRET_KEY=sk_live_your_live_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_live_your_live_stripe_publishable_key_here

# 🔔 Webhook secret from Stripe Dashboard -> Webhooks -> Add endpoint
# Webhook URL: https://your-domain.com/api/stripe/webhook
# Events: payment_intent.succeeded, payment_intent.payment_failed
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

#
# 🔑 OAuth Providers (Optional)
#
# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=https://your-domain.com/auth/callback/github

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://your-domain.com/auth/callback/google

#
# 🚩 Feature Flags
#
DISABLE_SIGNUPS=false
DISABLE_EMAIL_AUTH=false
```

## 🔒 Security Notes:

### Generate Secure Secrets:

```bash
# Generate random secrets (run these commands to get secure values)
openssl rand -hex 32  # For ACCESS_TOKEN_SECRET
openssl rand -hex 32  # For REFRESH_TOKEN_SECRET
```

### Stripe Configuration:

1. **Get Production Keys**: Go to https://dashboard.stripe.com/developers/api-keys
2. **Create Webhook**:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
3. **Test Payment Flow**: Use Stripe's test mode first

### Database Security:

- Use SSL connections in production
- Create dedicated database user with minimal permissions
- Enable connection pooling
- Set up automated backups
