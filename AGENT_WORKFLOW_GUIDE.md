# 🤖 AI Agent Workflow Guide

> **CRITICAL**: This guide must be followed by ALL AI agents working on this project.

## 🚨 Before You Start ANY Work

### 1. Read the Single Source of Truth

```bash
# ALWAYS read this first
cat AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md
```

### 2. Validate Your Context

```bash
# Run context validation
pnpm validate:context
```

### 3. Check Active Work

- Review the "Active Work Items" section in the Single Source of Truth
- Ensure you're not duplicating work
- Coordinate with other agents if needed

## 📋 Standard Workflow

### Step 1: Environment Setup

```bash
# Pull latest changes
git pull origin main

# Create feature branch
git checkout -b feature/[descriptive-name]

# Install dependencies (if needed)
pnpm install

# Start development environment
docker compose -p reactive-resume up -d
```

### Step 2: Development

```bash
# Run health checks frequently
pnpm health:check

# Fix issues as they arise
pnpm lint:fix
pnpm typecheck
```

### Step 3: Pre-Commit Validation

```bash
# This runs automatically via husky, but you can run manually
pnpm validate:deploy
```

### Step 4: Commit & Push

```bash
# Stage changes
git add .

# Commit with conventional format
git commit -m "feat(scope): description"

# Push to remote
git push origin feature/[descriptive-name]
```

## 🔍 Code Quality Standards

### TypeScript Rules

- **NEVER** use `any` type
- **ALWAYS** use explicit return types for functions
- **ALWAYS** use proper null checks (`?.` and `??`)
- **NEVER** disable TypeScript with `// @ts-ignore`

### Code Style

- Use meaningful variable names
- Add JSDoc comments for complex functions
- Follow the existing code patterns
- No console.log statements in production code

### Testing

- Write tests for new functionality
- Ensure all existing tests pass
- Use descriptive test names

## 🛡️ Safeguards in Place

### Automatic Checks

1. **Pre-commit hook**: Runs linting, type checking, and tests
2. **Pre-push hook**: Runs full test suite and build
3. **ESLint**: Enforces code quality rules
4. **TypeScript**: Catches type errors
5. **Husky**: Manages git hooks

### Manual Checks

```bash
# Run before any major work
pnpm validate:context

# Run before deployment
pnpm validate:deploy
```

## 📝 Documentation Requirements

### Update Single Source of Truth

When you complete work, update:

1. Project status table
2. Active work items
3. Last modified timestamp
4. Any blockers or decisions

### Example Update

````markdown
## Active Work Items

```typescript
const ACTIVE_TASKS = {
  task_001: {
    agent: "claude-3.5-sonnet",
    description: "Implemented credit system database migration",
    startTime: "2024-01-01T10:00:00Z",
    endTime: "2024-01-01T12:00:00Z",
    branch: "feature/credit-system",
    files: ["tools/prisma/schema.prisma"],
    status: "completed",
  },
};
```
````

## 🚫 What NOT to Do

### Don't Create Duplicate Files

- Check existing implementations first
- Update existing files instead of creating new ones
- Don't create multiple documentation files for the same purpose

### Don't Bypass Safeguards

- Don't disable ESLint rules
- Don't use `// @ts-ignore`
- Don't skip tests
- Don't commit without running checks

### Don't Work in Isolation

- Always update the Single Source of Truth
- Coordinate with other agents
- Document your decisions

## 🆘 When Things Go Wrong

### Build Fails

1. Check TypeScript errors: `pnpm typecheck`
2. Check linting errors: `pnpm lint`
3. Check test failures: `pnpm test`
4. Review recent changes: `git log --oneline -5`

### Merge Conflicts

1. Pull latest changes: `git pull origin main`
2. Resolve conflicts manually
3. Test the resolution: `pnpm health:check`
4. Commit the resolution

### Database Issues

1. Check migration status: `pnpm prisma migrate status`
2. Don't force migrations
3. Test in development first
4. Review migration files

## 📊 Progress Tracking

### Update Status

```typescript
// Add to Single Source of Truth
interface AgentUpdate {
  timestamp: string;
  agent: string;
  action: "started" | "completed" | "blocked";
  description: string;
  files?: string[];
  blockers?: string[];
}
```

### Handoff Protocol

When passing work to another agent:

1. Update Single Source of Truth with current state
2. Commit all changes
3. Document any blockers or decisions needed
4. Update Active Work Items section

## 🎯 Success Criteria

### Code Quality

- [ ] All TypeScript errors resolved
- [ ] All ESLint warnings fixed
- [ ] All tests passing
- [ ] Build successful
- [ ] No console.log statements
- [ ] No hardcoded credentials

### Documentation

- [ ] Single Source of Truth updated
- [ ] Code properly commented
- [ ] API documentation updated (if applicable)
- [ ] Changelog updated (if applicable)

### Process

- [ ] Feature branch used
- [ ] Conventional commits used
- [ ] Pre-commit hooks passed
- [ ] Pre-push hooks passed
- [ ] Context validation passed

## 🔧 Quick Reference

### Essential Commands

```bash
# Health check
pnpm health:check

# Context validation
pnpm validate:context

# Deployment validation
pnpm validate:deploy

# Development
pnpm dev

# Testing
pnpm test
pnpm test:watch

# Linting
pnpm lint
pnpm lint:fix

# Type checking
pnpm typecheck

# Building
pnpm build
```

### Git Workflow

```bash
# Start work
git checkout main
git pull origin main
git checkout -b feature/[name]

# During work
git add .
git commit -m "feat(scope): description"

# Finish work
git push origin feature/[name]
# Create PR
```

## 📞 Emergency Contacts

### If You're Stuck

1. Check the Single Source of Truth for similar issues
2. Review recent commits for patterns
3. Check the project's GitHub issues
4. Document the blocker in the Single Source of Truth

### If You Break Something

1. Don't panic
2. Check git status: `git status`
3. Review recent changes: `git log --oneline -5`
4. Rollback if needed: `git revert <commit>`
5. Document the issue in Single Source of Truth

---

**Remember**: This project's success depends on following these guidelines.
When in doubt, refer to the Single Source of Truth document.
