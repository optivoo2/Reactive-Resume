# ✅ **ESSENTIAL DEPLOYMENT CHECKLIST**

## 🚀 **Pre-Deployment Validation**

Run the automated validation:
```bash
./scripts/validate-production.sh
```

## 📋 **Manual Checklist**

### **Environment Configuration**
- [ ] `NODE_ENV=production` set
- [ ] `STRIPE_SECRET_KEY` configured (starts with `sk_live_` for production)
- [ ] `STRIPE_PUBLISHABLE_KEY` configured (starts with `pk_live_` for production)
- [ ] `STRIPE_WEBHOOK_SECRET` configured (starts with `whsec_`)
- [ ] `DATABASE_URL` configured with SSL
- [ ] Strong `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` set

### **Stripe Dashboard Setup**
- [ ] Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
- [ ] Add endpoint: `https://yourdomain.com/api/stripe/webhook`
- [ ] Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
- [ ] Copy webhook secret to environment variables
- [ ] Verify products exist (should show 4 credit packages)

### **Application Build**
- [ ] Run `pnpm build` successfully
- [ ] No TypeScript errors: `pnpm typecheck`
- [ ] No linting errors: `pnpm lint`
- [ ] All tests pass: `pnpm test`

### **Database**
- [ ] Database accessible via `DATABASE_URL`
- [ ] Migrations applied: `pnpm prisma:migrate:deploy`
- [ ] Stripe products/prices synced with database

### **SSL & Security**
- [ ] HTTPS configured for production domain
- [ ] SSL certificates valid
- [ ] Environment variables secured (not in code)

## 🚀 **Deployment Commands**

```bash
# 1. Build application
pnpm build

# 2. Run production validation
./scripts/validate-production.sh

# 3. Start production server
pnpm start
```

## 🔍 **Post-Deployment Validation**

After deployment, test these endpoints:
```bash
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/stripe/config  
curl https://yourdomain.com/api/stripe/packages
```

### **Test Payment Flow**
1. Visit: `https://yourdomain.com/dashboard/credits`
2. Select a credit package
3. Complete checkout process
4. Verify payment in Stripe Dashboard
5. Confirm credits added to user account

## 🚨 **Rollback Plan**

If issues occur:
1. **Immediate**: Revert to previous deployment
2. **Check**: Stripe Dashboard for failed payments
3. **Review**: Application logs for errors
4. **Verify**: Environment configuration

## 📞 **Support Resources**

- **Stripe Dashboard**: https://dashboard.stripe.com
- **Stripe Docs**: https://docs.stripe.com
- **Health Check**: `https://yourdomain.com/api/health`

---

**✅ Ready for Production when all items above are checked!**
