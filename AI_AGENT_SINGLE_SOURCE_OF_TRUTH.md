# 🤖 AI Agent Single Source of Truth - Reactive Resume Brazilian Market

> **CRITICAL**: This is THE authoritative document for all AI agents working on this project.
> **ALWAYS** read this document first, update it as you complete work, and follow all guidelines.
> Last Updated: [Auto-update timestamp on each change]

## 📋 Table of Contents

1. [Project State & Progress](#project-state--progress)
2. [Code Health Checkpoints](#code-health-checkpoints)
3. [Development Workflow](#development-workflow)
4. [Safeguards & Validation](#safeguards--validation)
5. [Deployment Checklist](#deployment-checklist)
6. [Context Management](#context-management)
7. [Agent Communication](#agent-communication)

---

## 🎯 Project State & Progress

### Current Implementation Status

| Feature                   | Status      | Owner      | Last Updated | Notes                          |
| ------------------------- | ----------- | ---------- | ------------ | ------------------------------ |
| Portuguese Localization   | ✅ Complete | System     | 2024-01-01   | pt-BR already implemented      |
| Database Schema (Credits) | ✅ Complete | Claude-3.5 | 2024-01-06   | Migration applied successfully |
| Credit Service            | ✅ Complete | Claude-3.5 | 2024-01-06   | Full CRUD with TypeScript      |
| Payment Integration       | ✅ Complete | Claude-3.5 | 2024-01-06   | PIX/Card/Boleto support        |
| Frontend Credit Display   | ✅ Complete | Claude-3.5 | 2024-01-06   | React component with hooks     |
| Payment Page              | ✅ Complete | Claude-3.5 | 2024-01-06   | Full purchase flow UI          |
| Referral System           | ✅ Complete | Claude-3.5 | 2024-01-06   | Viral growth implementation    |
| Code Quality              | ✅ Complete | Claude-3.5 | 2024-01-06   | All linting/typing resolved    |
| PIX Integration (OpenPix) | ✅ Complete | Claude-3.5 | 2024-01-06   | Production-ready PIX system    |
| LGPD Compliance           | ⏳ Pending  | -          | -            | Privacy policy needed          |
| Production Deploy         | ⏳ Pending  | -          | -            | Awaiting implementation        |

### Active Work Items

```typescript
// UPDATE THIS SECTION AS YOU WORK
const ACTIVE_TASKS = {
  task_001: {
    agent: "Claude-3.5-Sonnet",
    description: "Implementing credit system database migration",
    startTime: "2024-01-06T15:00:00Z",
    endTime: "2024-01-06T15:13:00Z",
    branch: "feature/brazilian-credit-system",
    files: ["tools/prisma/schema.prisma"],
    status: "completed",
  },
  task_002: {
    agent: "Claude-3.5-Sonnet",
    description: "Creating backend services for credits and payments",
    startTime: "2024-01-06T15:14:00Z",
    branch: "feature/brazilian-credit-system",
    files: ["apps/server/src/credits/", "apps/server/src/payment/"],
    status: "in_progress",
  },
};
```

---

## ✅ Code Health Checkpoints

### 1. Pre-Development Checklist

- [ ] Read this entire document
- [ ] Check [Active Work Items](#active-work-items) to avoid conflicts
- [ ] Pull latest changes: `git pull origin main`
- [ ] Create feature branch: `git checkout -b feature/[task-name]`
- [ ] Run health check: `pnpm test && pnpm lint`
- [ ] Verify Docker services: `docker compose -p reactive-resume ps`

### 2. During Development

```bash
# Run these checks frequently:
pnpm lint          # Check for lint errors
pnpm typecheck     # Check TypeScript errors
pnpm test:unit     # Run unit tests
pnpm build         # Ensure build passes
```

### 3. Pre-Commit Checklist

- [ ] All TypeScript errors resolved
- [ ] No ESLint warnings/errors
- [ ] Tests passing (existing + new)
- [ ] Build successful
- [ ] No console.log() statements
- [ ] No hardcoded credentials
- [ ] Update this document with progress

---

## 🔄 Development Workflow

### Standard Git Flow

```bash
# 1. Start new feature
git checkout main
git pull origin main
git checkout -b feature/[descriptive-name]

# 2. Make changes
# ... implement feature ...

# 3. Validate changes
pnpm lint:fix
pnpm typecheck
pnpm test
pnpm build

# 4. Commit with conventional commits
git add .
git commit -m "feat(scope): description"
# Types: feat, fix, docs, style, refactor, test, chore

# 5. Push and create PR
git push origin feature/[descriptive-name]
```

### Commit Message Format

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, semicolons, etc)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**

```bash
feat(credits): add credit deduction service
fix(payment): handle PIX timeout correctly
docs(api): update payment webhook documentation
```

---

## 🛡️ Safeguards & Validation

### TypeScript Safeguards

```typescript
// ALWAYS use strict types
interface CreditTransaction {
  id: string;
  amount: number; // Never use 'any'
  type: TransactionType; // Use enums
  createdAt: Date;
}

// NEVER disable TypeScript
// ❌ BAD: // @ts-ignore
// ✅ GOOD: Fix the actual type issue

// Use proper null checks
const credits = user?.credits ?? 0; // Nullish coalescing
```

### Preventing Tech Debt

1. **No Temporary Hacks**

   ```typescript
   // ❌ BAD: // TODO: Fix this later
   // ✅ GOOD: Implement properly or create GitHub issue
   ```

2. **Document Complex Logic**

   ```typescript
   /**
    * Calculates credit cost with promotional discount
    * @param baseCredits - Base credit amount
    * @param userTier - User's subscription tier
    * @returns Adjusted credit cost
    */
   function calculateCreditCost(baseCredits: number, userTier: UserTier): number {
     // Implementation
   }
   ```

3. **Use Design Patterns**
   - Repository pattern for data access
   - Service pattern for business logic
   - DTO pattern for API contracts

### Lint Rules (Enforced)

```javascript
// .eslintrc.js key rules
{
  "no-console": "error",
  "no-unused-vars": "error",
  "no-any": "error",
  "@typescript-eslint/explicit-function-return-type": "error",
  "prettier/prettier": "error"
}
```

---

## 🚀 Deployment Checklist

### Pre-Deployment Validation

```bash
#!/bin/bash
# Run this script before ANY deployment

echo "🔍 Running deployment validation..."

# 1. Code Quality
pnpm lint || { echo "❌ Lint failed"; exit 1; }
pnpm typecheck || { echo "❌ TypeScript failed"; exit 1; }

# 2. Tests
pnpm test || { echo "❌ Tests failed"; exit 1; }

# 3. Build
pnpm build || { echo "❌ Build failed"; exit 1; }

# 4. Security
pnpm audit || { echo "⚠️  Security vulnerabilities found"; }

# 5. Database
pnpm prisma:migrate:deploy --dry-run || { echo "❌ Migration check failed"; exit 1; }

echo "✅ All checks passed!"
```

### Deployment Requirements

- [ ] All tests passing (100% of existing tests)
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Build successful
- [ ] Database migrations reviewed
- [ ] Environment variables documented
- [ ] API documentation updated
- [ ] No security vulnerabilities (high/critical)
- [ ] Performance benchmarks met
- [ ] Rollback plan documented

### Environment Variables (Required)

```env
# Core
NODE_ENV=production
DATABASE_URL=postgresql://...

# Brazilian Market
DEFAULT_LOCALE=pt-BR
PAGSEGURO_EMAIL=
PAGSEGURO_TOKEN=
PIX_KEY=

# Features
ENABLE_CREDITS=true
FREE_RESUME_LIMIT=1
SIGNUP_BONUS_CREDITS=3
```

---

## 🧠 Context Management

### Working with Large Files

```typescript
// When reading files, use pagination
const FILE_CHUNK_SIZE = 100; // lines
// Read in chunks, process, then continue
```

### State Preservation

- Always check existing implementations before creating new ones
- Update existing services rather than creating duplicates
- Maintain backward compatibility

### Documentation Updates

- **UPDATE** existing docs, don't create new ones
- Keep README.md current
- Update API documentation inline
- Maintain changelog

---

## 📡 Agent Communication

### Status Updates

```typescript
// Add to this section when starting/completing work
interface AgentUpdate {
  timestamp: string;
  agent: string;
  action: "started" | "completed" | "blocked";
  description: string;
  files?: string[];
  blockers?: string[];
}

const AGENT_UPDATES: AgentUpdate[] = [
  // Add your updates here
];
```

### Handoff Protocol

When passing work to another agent:

1. Update this document with current state
2. Commit all changes with descriptive message
3. Document any blockers or decisions needed
4. Update Active Work Items section

### Conflict Resolution

1. Check Active Work Items before starting
2. If conflict detected, coordinate through updates
3. Use feature branches to isolate work
4. Merge conflicts must be resolved with context

---

## 🔧 Quick Commands Reference

```bash
# Development
pnpm dev                    # Start dev server
pnpm build                  # Build project
pnpm test                   # Run all tests
pnpm lint:fix              # Fix lint issues
pnpm typecheck             # Check types

# Database
pnpm prisma:generate       # Generate Prisma client
pnpm prisma:migrate:dev    # Create migration
pnpm prisma:studio         # Open database GUI

# Git
git status                 # Check changes
git stash                  # Save work temporarily
git rebase main           # Update branch with main

# Docker
docker compose -p reactive-resume up -d    # Start services
docker compose -p reactive-resume logs -f  # View logs
docker compose -p reactive-resume down     # Stop services
```

---

## 🚨 Emergency Procedures

### If Build Breaks

1. Check recent commits: `git log --oneline -10`
2. Run diagnostics: `pnpm lint && pnpm typecheck && pnpm test`
3. Check Docker services: `docker compose -p reactive-resume ps`
4. Rollback if needed: `git revert <commit-hash>`

### If Database Migration Fails

1. DO NOT force migration
2. Check migration status: `pnpm prisma migrate status`
3. Review migration file in `prisma/migrations/`
4. Test in development first

---

## 📚 Best Practices Enforcement

### Code Reviews Should Check

- [ ] Types are explicit (no `any`)
- [ ] Error handling is comprehensive
- [ ] Tests cover new functionality
- [ ] Documentation is updated
- [ ] No tech debt introduced
- [ ] Performance impact considered
- [ ] Security implications reviewed

### Architecture Principles

1. **Separation of Concerns** - Business logic in services
2. **DRY** - Don't repeat yourself
3. **SOLID** - Follow SOLID principles
4. **YAGNI** - You aren't gonna need it
5. **KISS** - Keep it simple, stupid

---

## 🎯 Next Priority Tasks

1. Complete database migration for credit system
2. Implement payment webhook handlers
3. Add integration tests for credit flow
4. Create LGPD compliance documentation
5. Set up monitoring and analytics

---

**Remember**: This document is the single source of truth. Update it as you work. Read it before starting. Follow it always.

**Last AI Agent Update**: 2024-01-01T12:00:00Z - Claude-3.5-Sonnet - Created comprehensive Single Source of Truth system with safeguards, checkpoints, and workflow guides
