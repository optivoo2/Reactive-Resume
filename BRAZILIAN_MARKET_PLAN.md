# Brazilian Market Implementation Plan for Reactive Resume

## Overview

Transform Reactive Resume into a credit-based freemium service for the Brazilian market with minimal development effort.

## Current Advantages

✅ **Already has Portuguese (pt-BR) translation**
✅ Open-source with MIT license (can commercialize)
✅ Solid authentication system
✅ Modern tech stack (React + NestJS)
✅ Already tracks views/downloads

## Implementation Strategy

### Phase 1: Database Changes (2-3 days)

#### 1.1 Update User Model

```prisma
model User {
  // ... existing fields ...
  credits          Int      @default(3) // Start with 3 free credits
  referralCode     String   @unique @default(cuid())
  referredBy       String?
  totalEarned      Int      @default(0) // Track lifetime credits earned
}
```

#### 1.2 Create Credit Transaction Table

```prisma
model CreditTransaction {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  amount      Int      // Positive for credits, negative for usage
  type        TransactionType
  description String
  metadata    Json?    // Store payment info, referral info, etc
  createdAt   DateTime @default(now())
}

enum TransactionType {
  PURCHASE
  REFERRAL_BONUS
  SIGNUP_BONUS
  RESUME_CREATION
  PREMIUM_TEMPLATE
  AI_USAGE
  EXPORT_DOCX
}
```

#### 1.3 Update Resume Model

```prisma
model Resume {
  // ... existing fields ...
  isPremium    Boolean  @default(false)
  templateType String   @default("free") // free, premium
}
```

### Phase 2: Payment Integration (3-4 days)

#### 2.1 Brazilian Payment Provider

**Recommended: PagSeguro or Mercado Pago**

- Both support PIX (instant payment - very popular in Brazil)
- Support credit cards and boleto
- Easy integration

#### 2.2 Credit Packages

```typescript
const CREDIT_PACKAGES = [
  { credits: 5, price: 9.9, label: "Pacote Básico" },
  { credits: 15, price: 24.9, label: "Pacote Popular", badge: "Mais Vendido" },
  { credits: 30, price: 39.9, label: "Pacote Profissional", savings: "33%" },
  { credits: 100, price: 99.9, label: "Pacote Empresa", savings: "50%" },
];
```

### Phase 3: Feature Restrictions (2-3 days)

#### 3.1 Credit Usage Rules

```typescript
const CREDIT_COSTS = {
  CREATE_RESUME: 1, // After free resume
  PREMIUM_TEMPLATE: 2, // One-time per template
  AI_IMPROVE_TEXT: 1, // Per use
  AI_TRANSLATE: 2, // Per resume
  EXPORT_DOCX: 3, // Per export
  REMOVE_WATERMARK: 5, // One-time per resume
  CUSTOM_DOMAIN: 10, // Monthly
};

const FREE_FEATURES = {
  RESUMES_COUNT: 1,
  TEMPLATES: ["azurill", "bronzor", "chikorita"], // Basic templates
  PDF_EXPORT: true,
  PUBLIC_LINK: true,
  BASIC_EDITING: true,
};
```

### Phase 4: Viral Features (2-3 days)

#### 4.1 Referral System

```typescript
const REFERRAL_REWARDS = {
  REFERRER: 3, // Credits for person who shared
  REFERRED: 2, // Bonus credits for new user
  SOCIAL_SHARE: 1, // Share on social media
};
```

#### 4.2 Social Sharing

- Share resume on LinkedIn = 1 credit
- Share success story = 2 credits
- Write a review = 2 credits

### Phase 5: Minimal UI Changes (2-3 days)

#### 5.1 Add Credit Display

- Show credits in header: "💳 Créditos: 15"
- Add "Comprar Créditos" button
- Show credit cost before premium actions

#### 5.2 Brazilian-Specific Changes

- Set pt-BR as default language
- Add Brazilian phone format validation
- Add CPF field (optional) for invoices
- Brazilian date format (DD/MM/YYYY)

## Implementation Files to Modify

### Backend Changes

1. `/apps/server/src/user/user.service.ts` - Add credit management
2. `/apps/server/src/payment/` - New payment module
3. `/apps/server/src/resume/resume.service.ts` - Add credit checks
4. `/apps/server/src/auth/auth.service.ts` - Add referral code generation

### Frontend Changes

1. `/apps/client/src/components/` - Add CreditDisplay component
2. `/apps/client/src/pages/dashboard/` - Add payment page
3. `/apps/client/src/services/payment/` - Payment service
4. `/apps/client/src/stores/user.ts` - Add credit state

### Database Migration

1. Run `pnpm prisma:migrate:dev` after schema changes

## Quick Start Implementation

### Step 1: Set Portuguese as Default

```javascript
// In apps/client/src/providers/locale.tsx
const defaultLocale = "pt-BR";
```

### Step 2: Add Environment Variables

```env
# Payment Provider
PAGSEGURO_EMAIL=your-email@domain.com
PAGSEGURO_TOKEN=your-token
PAGSEGURO_SANDBOX=false

# Referral System
REFERRAL_ENABLED=true
SIGNUP_BONUS_CREDITS=3
```

### Step 3: Create Payment Webhook

```typescript
// apps/server/src/payment/payment.controller.ts
@Post('webhook/pagseguro')
async handlePaymentWebhook(@Body() payload: any) {
  // Verify payment
  // Add credits to user
  // Create transaction record
}
```

## Marketing Strategy

### Launch Features

1. **"Crie seu Currículo Grátis"** - Emphasize free start
2. **"Compartilhe e Ganhe"** - Viral referral program
3. **"Pague uma vez, use sempre"** - No subscriptions
4. **"100% em Português"** - Fully localized

### Pricing Psychology

- Start low: R$ 9,90 (about $2 USD)
- Popular package at R$ 24,90
- Show savings percentage
- Use PIX for instant payment

## Timeline & Effort

**Total Development Time: 10-15 days**

1. Week 1: Database, credit system, payment integration
2. Week 2: UI changes, testing, deployment

**Minimal Team:**

- 1 Full-stack developer
- 1 Designer for payment UI (optional)

## Revenue Model

### Expected Conversions

- Free to Paid: 3-5% (industry standard)
- Average Purchase: R$ 24,90
- Referral Rate: 15-20%

### Monthly Projections (1000 users)

- 30-50 paying users
- Revenue: R$ 750 - R$ 1,250
- Growth through referrals: 150-200 new users

## Deployment

### Use Existing Docker Setup

```bash
# Update .env with Brazilian settings
# Deploy with existing docker-compose
docker-compose up -d
```

### Brazilian Hosting (Optional)

- Consider AWS São Paulo region for lower latency
- Or use Locaweb/UOL Host for local presence

## Legal Considerations

- Add Terms of Service in Portuguese
- Privacy Policy compliant with LGPD (Brazilian GDPR)
- Add invoice generation for Brazilian tax

## Next Steps

1. Fork the repository
2. Create `feature/brazilian-market` branch
3. Implement database changes
4. Integrate payment provider
5. Add credit system
6. Update UI for credits
7. Test with Brazilian users
8. Launch with marketing campaign

This plan builds on the existing codebase with minimal changes while adding a sustainable revenue model perfect for the Brazilian market.
