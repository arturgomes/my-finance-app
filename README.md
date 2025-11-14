# My Billings

Personal finance management application built with React, TypeScript, and MongoDB.

## Tech Stack

### Frontend (Web)
- React 19 with TypeScript
- Vite for build tooling
- React Router for navigation
- TanStack Query for data fetching
- Tailwind CSS for styling
- Vitest + React Testing Library for testing
- Biome for linting and formatting

### Backend (API)
- Fastify
- MongoDB with Mongoose
- TypeScript
- Zod for validation

## Project Structure

```
packages/
├── api/                    # Fastify API server
│   └── src/
│       ├── database/       # MongoDB connection
│       └── server.ts
├── web/                    # React web application
│   └── src/
│       ├── core/           # Core functionality
│       │   ├── auth/       # Authentication
│       │   ├── sync/       # Data synchronization
│       │   └── storage/    # Local storage
│       ├── modules/        # Feature modules
│       │   ├── dashboard/
│       │   ├── transactions/
│       │   ├── accounts/
│       │   ├── loans/
│       │   ├── planning/
│       │   └── reports/
│       ├── shared/         # Shared utilities
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── types/
│       │   └── utils/
│       └── services/       # API services
├── shared/                 # Shared code (≥2 packages)
└── api-schema/             # API type definitions
```

## Setup Instructions

### Prerequisites

- Node.js 18+ or 20+
- MongoDB (local or cloud instance)
- npm or pnpm

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Configure environment variables:

Create a `.env` file in `packages/api/`:

```env
MONGODB_URI=mongodb://localhost:27017/my-billings
PORT=3333
```

Create a `.env` file in `packages/web/` if needed:

```env
VITE_API_URL=http://localhost:3333
```

### Development

Run both frontend and backend in development mode:

```bash
npm run dev
```

Or run them separately:

```bash
# Frontend only (port 5173)
npm run dev:web

# Backend only (port 3000)
npm run dev:api
```

### Testing

```bash
# Run tests in web package
npm run test --workspace=packages/web

# Run tests with UI
npm run test:ui --workspace=packages/web

# Run tests with coverage
npm run test:coverage --workspace=packages/web
```

### Linting & Type Checking

```bash
# Run Biome linter
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Format code
npm run format

# Type checking
npm run typecheck
```

### Build

```bash
# Build all packages
npm run build

# Build specific package
npm run build --workspace=packages/web
npm run build --workspace=packages/api
```

## Code Quality Standards

This project follows strict code quality standards defined in [CLAUDE.md](./CLAUDE.md):

- TypeScript with strict mode
- Biome for linting (cyclomatic complexity ≤10)
- Test-Driven Development (TDD)
- Pure functions preferred over classes
- Early returns to reduce nesting
- Conventional Commits for git messages

### Quick Commands

```bash
# Before committing, ensure:
npm run lint:fix          # Fix linting issues
npm run typecheck         # Check TypeScript
npm run test --workspace=packages/web  # Run tests
```

## Acceptance Criteria

- ✅ TypeScript compiles without errors
- ✅ `biome check --apply .` passes
- ✅ Project folder structure created
- ✅ Vitest configured for testing
- ✅ MongoDB connection configured
- ✅ React Router installed

## References

- [PRD.md](./PRD.md) - Product Requirements Document
- [CLAUDE.md](./CLAUDE.md) - Engineering Standards
- [Issue #001](./documents/issues/001-setup-projeto.md) - Setup Task Details
