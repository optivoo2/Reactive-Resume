you a# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Reactive Resume is a free and open-source resume builder built with React (client), NestJS (server), and PostgreSQL. The project uses Nx as a monorepo tool and pnpm as the package manager.

## Architecture

The codebase is organized as an Nx monorepo with the following structure:

### Applications (`apps/`)

- **client**: React frontend application (Vite + TypeScript)
- **server**: NestJS backend API (Webpack + TypeScript)
- **artboard**: Separate React app for resume rendering/preview

### Libraries (`libs/`)

- **schema**: Shared Zod schemas and TypeScript types (used by both frontend and backend)
- **ui**: React component library with Tailwind CSS styling
- **dto**: Data Transfer Objects shared between client and server
- **utils**: Shared utility functions
- **hooks**: Custom React hooks
- **parser**: Resume parsing functionality

### Key Technologies

- **Database**: PostgreSQL with Prisma ORM (schema at `tools/prisma/schema.prisma`)
- **Authentication**: Passport.js with JWT, supports email/GitHub/Google/OpenID
- **Styling**: Tailwind CSS with Radix UI components
- **State Management**: Zustand and React Query (TanStack)
- **Internationalization**: LinguiJS with Crowdin integration
- **File Storage**: MinIO for resume PDFs and user avatars
- **PDF Generation**: Puppeteer for resume rendering

## Development Commands

### Core Development

```bash
pnpm dev                 # Start all apps in development mode
pnpm build              # Build all apps for production
pnpm start              # Start production server (after build)
pnpm test               # Run all tests
pnpm test:watch         # Run tests in watch mode
pnpm test:related       # Run tests for changed files only
```

### Code Quality

```bash
pnpm lint               # Lint all projects
pnpm lint:fix           # Fix linting issues
pnpm typecheck          # Run TypeScript checks
pnpm format             # Check formatting
pnpm format:fix         # Fix formatting issues
pnpm health:check       # Run typecheck, lint, and test together
```

### Database Management

```bash
pnpm prisma:generate    # Generate Prisma client
pnpm prisma:migrate     # Deploy migrations to production
pnpm prisma:migrate:dev # Create and apply new migration in development
```

### Internationalization

```bash
pnpm messages:extract   # Extract translatable strings
pnpm crowdin:sync       # Push/pull translations to/from Crowdin
```

### Individual App Commands

```bash
nx serve client         # Start only the client app
nx serve server         # Start only the server app
nx serve artboard       # Start only the artboard app
nx build client         # Build only the client app
nx test server          # Test only the server app
nx lint ui              # Lint only the UI library
```

## Important Development Notes

### Database Schema Features

The Prisma schema includes:

- User management with multi-provider authentication
- Resume data with JSON fields for flexible content
- Credit system for premium features (Brazilian market)
- PIX payment integration via @woovi/node-sdk
- LGPD compliance features for Brazilian data protection

### Brazilian Market Adaptations

This fork includes specific features for the Brazilian market:

- Portuguese as default locale (`pt-BR`)
- PIX payment integration
- LGPD compliance implementation
- Credit-based premium features
- Referral system

### Testing Strategy

- Uses Vitest for unit testing
- Testing setup varies by project type:
  - React apps: Vitest + @testing-library/react
  - NestJS server: Jest
  - Libraries: Vitest with appropriate test utilities

### Deployment Considerations

- Node.js version requirement: >=22.13.1
- Requires environment variables setup (see `.env.example`)
- Database migrations must run before server start
- Prisma client generation needed before build

### Code Organization Patterns

- Shared types and schemas in `libs/schema`
- UI components follow Radix UI + Tailwind patterns
- Server follows NestJS module structure with decorators
- Form handling uses React Hook Form + Zod validation
- File uploads handled via MinIO integration

## Nx Workspace Integration

This project has Nx MCP server integration. Use nx\_\* tools for:

- Workspace analysis and project graph visualization
- Generator usage for scaffolding new components/features
- CI pipeline error diagnosis and resolution
- Understanding project dependencies and task execution
