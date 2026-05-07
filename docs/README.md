# Agent Instructions Documentation

This directory contains comprehensive coding standards and best practices for the Link Shortener project. These instructions are designed to be followed by LLMs, AI agents, and developers contributing to this codebase.

## Quick Start

**New contributor?** Start here:

1. Read the [AGENTS.md](../AGENTS.md) main index for an overview
2. Read [ORCHESTRATOR.md](./ORCHESTRATOR.md) to understand how docs connect
3. Identify which instruction doc covers your task
4. Read the relevant doc(s) before implementing
5. Follow the patterns and examples provided

## Documentation Index

### Navigation & Workflow

- **[ORCHESTRATOR.md](./ORCHESTRATOR.md)** - Integration guide & workflows
  - Workflows by task type, integration map
  - Decision trees, checklists
  - Feature-to-docs mapping

### Foundation

- **[NEXTJS.md](./NEXTJS.md)** - Next.js 16 framework standards
  - App Router patterns, Server/Client Components
  - API routes, middleware, deployment

### Language & Types

- **[TYPESCRIPT.md](./TYPESCRIPT.md)** - TypeScript strict mode standards
  - Type definitions, generics, utility types
  - Module system, error types

- **[REACT.md](./REACT.md)** - React 19 component standards
  - Component structure, hooks patterns
  - State management, event handling

### Data & Backend

- **[DATABASE.md](./DATABASE.md)** - Drizzle ORM patterns
  - Schema design, queries, relationships
  - Migrations, transactions, performance

- **[AUTHENTICATION.md](./AUTHENTICATION.md)** - Clerk integration
  - Auth flows, protected routes
  - User sync, webhooks, sessions

### Development Practices

- **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Project organization
  - Directory structure, file naming
  - Import paths, module boundaries

- **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** - Error management
  - Error classes, validation
  - API responses, logging

- **[STYLING.md](./STYLING.md)** - Tailwind CSS & UI standards
  - Utility-first CSS, components
  - Dark mode, responsive design

### Quality & Performance

- **[TESTING.md](./TESTING.md)** - Testing strategies
  - Unit/integration/E2E tests
  - Mocking, coverage goals

- **[PERFORMANCE.md](./PERFORMANCE.md)** - Optimization guidelines
  - Bundle optimization, caching
  - Database performance, monitoring

- **[API_DESIGN.md](./API_DESIGN.md)** - REST API standards
  - Endpoint design, request/response formats
  - Status codes, authentication, rate limiting

## How to Use

### Scenario: Adding a New Feature

1. **Planning**: Read [API_DESIGN.md](./API_DESIGN.md) if it's an API endpoint
2. **Backend**: Read [DATABASE.md](./DATABASE.md) for queries and [AUTHENTICATION.md](./AUTHENTICATION.md) for auth
3. **Frontend**: Read [REACT.md](./REACT.md) for components and [STYLING.md](./STYLING.md) for styling
4. **Testing**: Read [TESTING.md](./TESTING.md) for test patterns
5. **Error Handling**: Read [ERROR_HANDLING.md](./ERROR_HANDLING.md) for error responses

### Scenario: Fixing a Bug

1. Check [ERROR_HANDLING.md](./ERROR_HANDLING.md) for proper error patterns
2. Review [TESTING.md](./TESTING.md) for edge cases
3. Consult the relevant domain doc (DATABASE, REACT, etc.)

### Scenario: Refactoring Code

1. Review [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for organization
2. Check [TYPESCRIPT.md](./TYPESCRIPT.md) for type improvements
3. Reference [PERFORMANCE.md](./PERFORMANCE.md) for optimization opportunities

## Tech Stack at a Glance

| Layer      | Technology        | Version |
| ---------- | ----------------- | ------- |
| Framework  | Next.js           | 16.2.1  |
| UI         | React             | 19.2.4  |
| Language   | TypeScript        | 5       |
| Styling    | Tailwind CSS      | 4       |
| Database   | PostgreSQL (Neon) | -       |
| ORM        | Drizzle           | 0.45.2  |
| Auth       | Clerk             | 7.0.7   |
| Components | shadcn UI         | latest  |
| Linting    | ESLint            | 9       |

## Key Principles

1. **Type Safety**: Strict TypeScript mode everywhere
2. **Server-First**: Use Server Components by default
3. **Error Handling**: Typed errors with proper status codes
4. **Performance**: Optimize by default (images, fonts, code splitting)
5. **Security**: Authenticate by default, validate input always
6. **Testing**: Test critical paths and edge cases
7. **Organization**: One responsibility per file, clear naming

## Code Quality Checklist

Before committing, ensure your code:

- ✅ Follows the relevant instruction doc
- ✅ Passes TypeScript strict mode
- ✅ Has appropriate error handling
- ✅ Uses absolute imports (`@/`)
- ✅ Includes JSDoc comments for exported functions
- ✅ Has tests for complex logic
- ✅ Uses semantic HTML and accessible patterns
- ✅ Optimizes bundle size and performance

## Common Patterns

### File Structure

```
feature/
├── ComponentName.tsx       # Main component
├── ComponentName.test.tsx  # Tests
└── types.ts               # Feature types (optional)
```

### Component Template

```typescript
'use client';

import { useState } from 'react';

interface ComponentProps {
  prop1: string;
  onAction?: () => void;
}

export function Component({ prop1, onAction }: ComponentProps) {
  const [state, setState] = useState('');

  return <div>{state}</div>;
}
```

### API Endpoint Template

```typescript
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api";

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    // Implementation
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Extending These Guidelines

When you discover a pattern that's not in these docs:

1. **Document it**: Add to the relevant instruction file
2. **Test it**: Ensure it works in the project context
3. **Discuss it**: Get team agreement on the pattern
4. **Update this index**: Reflect changes in README

## FAQ

**Q: Which doc should I read first?**
A: Start with [AGENTS.md](../AGENTS.md) for an overview, then read the domain-specific doc.

**Q: What if the docs don't cover my use case?**
A: Check existing code for similar patterns, then ask for clarification before implementing.

**Q: Can I deviate from these standards?**
A: Only with explicit justification and team approval. Document the decision.

**Q: How often are these updated?**
A: As the project evolves and new patterns emerge. Check git history for changes.

**Q: Are these rules enforced?**
A: Yes. Code review will check for compliance with relevant guidelines.

---

**Version**: 1.0
**Last Updated**: April 2026
**Status**: Active & Maintained
