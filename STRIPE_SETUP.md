# Stripe Integration Setup

This document outlines the minimal steps required to set up Stripe payments for the Brazilian market implementation.

## 🔑 Environment Variables Required

Add these environment variables to your `.env` file:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...  # Your Stripe secret key (from Stripe Dashboard)
STRIPE_PUBLISHABLE_KEY=pk_test_...  # Your Stripe publishable key (from Stripe Dashboard)
STRIPE_WEBHOOK_SECRET=whsec_...  # Stripe webhook endpoint secret (from Stripe Dashboard)

# Optional: For client-side (if not using API endpoint)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...  # Same as STRIPE_PUBLISHABLE_KEY
```

## 📋 Setup Steps

### 1. Get Stripe Account
1. Create account at [stripe.com](https://stripe.com)
2. Complete verification for Brazilian market (optional for test mode)
3. Get API keys from Dashboard > Developers > API keys

### 2. Configure Webhooks
1. Go to Dashboard > Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Copy webhook secret

### 3. Test Integration
```bash
# Install Stripe CLI for testing
npm install -g stripe-cli

# Login to your Stripe account
stripe login

# Forward webhooks to local development
stripe listen --forward-to localhost:5173/api/stripe/webhook
```

## 🎯 Minimal Implementation

The current implementation includes:

### ✅ Backend (NestJS)
- **StripeService**: Payment processing, webhook handling
- **StripeController**: API endpoints for payments
- **StripeModule**: Module registration

### ✅ Frontend (React)
- **StripePaymentForm**: Complete payment form with Stripe Elements
- **StripeCreditsPage**: Credit packages and purchase flow

### 🔄 Migration from OpenPix
The implementation replaces OpenPix with minimal changes:
- Same credit system logic
- Same database schema
- Same pricing structure (R$ 0.10 per credit)
- Brazilian Real (BRL) currency support

## 🚀 Quick Start

1. **Add environment variables** (see above)
2. **Start the server** - Stripe module is already registered
3. **Update frontend route** - Replace OpenPix page with Stripe page
4. **Test payments** - Use Stripe test card numbers

### Test Cards
```
4242424242424242  # Visa success
4000000000000002  # Card declined
4000002500003155  # Requires authentication
```

## 🔒 Production Considerations

1. **Replace test keys** with live keys
2. **Configure webhook URL** for production domain
3. **Enable proper error handling** and logging
4. **Set up monitoring** for payment failures
5. **Implement retry logic** for failed webhooks

## 💡 Features Included

- ✅ One-time payments for credit packages
- ✅ Automatic credit addition via webhooks  
- ✅ Brazilian Real (BRL) currency
- ✅ Secure payment processing
- ✅ Mobile-responsive payment forms
- ✅ Portuguese localization
- ✅ Error handling and user feedback

## 🛠 Next Steps (Optional)

1. **Subscription billing** - For recurring payments
2. **Customer management** - Store customer data in Stripe
3. **Invoicing** - Generate invoices for purchases
4. **Analytics** - Track payment metrics
5. **Refunds** - Implement refund functionality

This setup provides a production-ready payment system with minimal configuration required.