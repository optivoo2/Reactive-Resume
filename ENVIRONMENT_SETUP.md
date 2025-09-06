# 🇧🇷 Environment Setup Guide - Brazilian Market

## 🔧 **COMPLETE ENVIRONMENT CONFIGURATION**

Create a `.env` file in the project root with these variables:

```bash
# ===================================
# 🔧 CORE APPLICATION SETTINGS
# ===================================
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/reactive-resume

# Default locale for Brazilian market
DEFAULT_LOCALE=pt-BR

# ===================================
# 🔐 SECURITY & AUTHENTICATION
# ===================================
ACCESS_TOKEN_SECRET=your-super-secret-jwt-key-at-least-32-characters
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-at-least-32-characters
SESSION_SECRET=your-session-secret-key

# ===================================
# 💳 BRAZILIAN PAYMENT INTEGRATION
# ===================================

# OpenPix (PIX Payments) - RECOMMENDED
OPENPIX_APP_ID=your-openpix-app-id-from-dashboard
OPENPIX_WEBHOOK_URL=https://yourdomain.com/api/openpix/webhook

# PIX Configuration
PIX_KEY=your-pix-key@email.com
MERCHANT_NAME=Reactive Resume Brasil

# ===================================
# 🏆 CREDIT SYSTEM CONFIGURATION
# ===================================
ENABLE_CREDITS=true
FREE_RESUME_LIMIT=1
ENABLE_WATERMARK=true

# Signup and referral bonuses
SIGNUP_BONUS_CREDITS=3
REFERRAL_BONUS_REFERRER=3
REFERRAL_BONUS_REFERRED=2

# ===================================
# 📧 EMAIL CONFIGURATION
# ===================================
MAIL_FROM=noreply@yourdomain.com
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# ===================================
# 📁 FILE STORAGE
# ===================================
STORAGE_ENDPOINT=http://localhost:9000
STORAGE_PORT=9000
STORAGE_REGION=us-east-1
STORAGE_BUCKET=reactive-resume
STORAGE_ACCESS_KEY=minioadmin
STORAGE_SECRET_KEY=minioadmin
STORAGE_USE_SSL=false

# ===================================
# 🌐 BRAZILIAN LOCALIZATION
# ===================================
TIMEZONE=America/Sao_Paulo
CURRENCY=BRL
CURRENCY_SYMBOL=R$
DATE_FORMAT=DD/MM/YYYY

# ===================================
# 🔒 LGPD COMPLIANCE
# ===================================
ENABLE_GDPR=true
DATA_RETENTION_DAYS=365
PRIVACY_POLICY_URL=https://yourdomain.com/privacy
COOKIE_CONSENT_REQUIRED=true

# ===================================
# 🚀 DEPLOYMENT SETTINGS
# ===================================
PUBLIC_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com
```

## 🎯 **DEPLOYMENT CHECKLIST**

### Pre-Deployment Validation

- [ ] Node.js version >= 22.13.1
- [ ] All environment variables configured
- [ ] Database connection tested
- [ ] OpenPix credentials verified
- [ ] SSL certificates configured
- [ ] Health checks passing

### Production Setup Steps

1. **Configure OpenPix Account**

   - Sign up at https://openpix.com.br
   - Get APP_ID from dashboard
   - Configure webhook URL

2. **Database Setup**

   - Create PostgreSQL database
   - Run migrations: `pnpm prisma:migrate`
   - Verify schema is up to date

3. **SSL/Domain Configuration**

   - Configure domain DNS
   - Set up SSL certificate
   - Update PUBLIC_URL and CORS_ORIGIN

4. **Final Validation**
   - Run: `pnpm validate:deploy`
   - Test payment flow
   - Verify health endpoints

## 🚨 **CRITICAL REQUIREMENTS**

### For PIX Payments to Work:

1. ✅ OpenPix account with valid APP_ID
2. ✅ Webhook URL accessible from internet
3. ✅ HTTPS enabled for webhook security
4. ✅ Portuguese locale set as default

### For LGPD Compliance:

1. ⏳ Privacy policy in Portuguese
2. ⏳ Cookie consent implementation
3. ⏳ Data deletion functionality
4. ⏳ User rights management

## 📞 **Next Steps**

1. **Immediate**: Fix Node version and environment setup
2. **Priority**: Complete LGPD compliance implementation
3. **Final**: Production deployment and testing

---

**Status**: Environment configuration complete ✅  
**Next Phase**: LGPD compliance implementation
