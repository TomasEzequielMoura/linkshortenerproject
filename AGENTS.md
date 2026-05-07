<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

---

# Link Shortener Project - LLM Agent Instructions

This document defines the coding standards and best practices for the Link Shortener project. All AI agents and LLMs contributing to this codebase must adhere to these standards.

## Tech Stack

- **Framework**: Next.js 16.2.1 (App Router)
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5 (strict mode)
- **UI Framework**: React 19.2.4
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle 0.45.2
- **Authentication**: Clerk 7.0.7
- **Styling**: Tailwind CSS 4 + shadcn UI
- **Linting**: ESLint 9

## ⚠️ CRITICAL: Instruction Docs — READ BEFORE CODING

**THIS IS MANDATORY.** Before generating ANY code, you MUST read the relevant instruction document from the `/docs` directory. Failure to do this will result in code that does not follow project standards and may require rework.

Each instruction document focuses on a specific area of the codebase and provides essential guidance for that domain. These are not optional guidelines—they are **authoritative standards** for this project.

### 📖 How to Use Instruction Docs

1. **Always start here first:** [ORCHESTRATOR.md](./docs/ORCHESTRATOR.md) — Shows workflows, decision trees, and how all docs connect
2. **Identify your domain:** Determine which area(s) your task touches (React, Database, API, etc.)
3. **Read the relevant doc(s):** Do NOT skip this step. Read the ENTIRE relevant `.md` file(s) from the list below
4. **Reference while coding:** Keep the doc open and refer back to it as you implement
5. **Only THEN generate code:** Once you've read and understood the relevant guidance

### 📚 Instruction Files by Domain

Choose and read the relevant doc(s) for your task:

- [NEXTJS.md](./docs/NEXTJS.md) — Next.js 16 framework, routing, Server/Client Components
- [TYPESCRIPT.md](./docs/TYPESCRIPT.md) — TypeScript strict mode, types, generics
- [REACT.md](./docs/REACT.md) — React 19 components, hooks, state management
- [DATABASE.md](./docs/DATABASE.md) — Drizzle ORM, queries, migrations, transactions
- [AUTHENTICATION.md](./docs/AUTHENTICATION.md) — Clerk integration, auth flows, protected routes
- [STYLING.md](./docs/STYLING.md) — Tailwind CSS, shadcn components, responsive design
- [PROJECT_STRUCTURE.md](./docs/PROJECT_STRUCTURE.md) — File organization, imports, structure
- [ERROR_HANDLING.md](./docs/ERROR_HANDLING.md) — Error classes, validation, API responses
- [PERFORMANCE.md](./docs/PERFORMANCE.md) — Optimization, caching, bundle size
- [TESTING.md](./docs/TESTING.md) — Unit/integration/E2E tests, mocking, coverage
- [API_DESIGN.md](./docs/API_DESIGN.md) — REST API standards, endpoints, status codes

## Quick Reference: Core Principles

### 1. **Type Safety First**

- TypeScript strict mode is **mandatory**
- Always type function parameters and return values explicitly
- Use inferred types from database schema for automatic sync
- Avoid `any`; use `unknown` and narrow types if needed

### 2. **Server-Driven Architecture**

- Use Server Components by default (Next.js 16)
- Mark with `'use client'` only when interactivity is needed
- Database queries belong in Server Components or API routes
- Pass data to Client Components via props

### 3. **One Responsibility Per File**

- One React component per file (unless small related variations)
- Group related utilities in dedicated files
- Use index files for explicit re-exports
- Import with `@/` absolute paths

### 4. **Error Handling as a Feature**

- Create typed error classes for different scenarios
- Return standardized API responses with status codes
- Always validate input before processing
- Log errors with context for debugging

### 5. **Component Composition Over Inheritance**

- Build UIs with small, focused components
- Use props for configuration, not global state
- Extract layout and feature components separately
- Keep shadcn components as-is; wrap if customization needed

### 6. **Performance-First Defaults**

- Use Tailwind utilities instead of custom CSS
- Lazy load with `dynamic()` for heavy components
- Paginate large result sets
- Optimize images with `<Image>` component

### 7. **Database Migrations as Code**

- Use Drizzle Kit for schema changes
- Never modify database directly; generate migrations
- Test migrations in development before production
- Version migrations with git

### 8. **Authenticated by Default**

- Protect routes via middleware or route guards
- Check authentication in API routes before processing
- Sync Clerk users to database via webhooks
- Validate user ownership of resources

## ⚠️ NON-NEGOTIABLE: Before You Start

**This checklist is mandatory for EVERY task, EVERY file, EVERY function:**

1. **READ the relevant instruction doc(s)** from `/docs` — this is the #1 priority
2. Check existing patterns in the codebase for consistency
3. Review error handling expectations for your use case
4. Validate your types with TypeScript strict mode
5. Test edge cases before submitting

**IF YOU SKIP STEP 1, YOUR CODE WILL NOT MEET PROJECT STANDARDS.** There are no exceptions.

## Example: Adding a New API Endpoint

1. Implement using REST principles and typed responses
2. Add validation schema if accepting input
3. Test with authentication and error cases

## Project Directory Structure

```
linkshortenerproject/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Auth pages (grouped routes)
│   ├── (dashboard)/         # Protected pages (grouped routes)
│   ├── api/                 # API endpoints
│   ├── layout.tsx           # Root layout + providers
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── ui/                  # shadcn components
│   ├── links/              # Feature components
│   └── common/             # Layout/shared components
├── db/                      # Database
│   ├── schema.ts           # Table definitions
│   ├── index.ts            # Database client
│   └── migrations/         # Generated migrations
├── lib/                    # Utilities
│   ├── utils.ts            # Common helpers
│   ├── errors.ts           # Error classes
│   ├── validation.ts       # Zod schemas
│   ├── api.ts              # API helpers
│   └── constants.ts        # App constants
├── docs/                   # Instruction files (this folder)
├── public/                 # Static assets
└── [config files]          # next.config.ts, tsconfig.json, etc.
```

## Common Patterns

### Creating a Component

```typescript
// components/links/LinkForm.tsx
import { useState } from 'react';
import { validateCreateLink, type CreateLinkInput } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface LinkFormProps {
  onSuccess?: (link: Link) => void;
}

export function LinkForm({ onSuccess }: LinkFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData);

      const validated = validateCreateLink(data);
      const response = await fetch('/api/links', {
        method: 'POST',
        body: JSON.stringify(validated),
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to create link');

      const link = await response.json();
      onSuccess?.(link);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-600">{error}</div>}
      <Input name="originalUrl" type="url" placeholder="https://example.com" required />
      <Input name="title" placeholder="Link title (optional)" />
      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create Link'}
      </Button>
    </form>
  );
}
```

### Creating an API Endpoint

```typescript
// app/api/links/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db, type NewLink } from "@/db";
import { UnauthorizedError } from "@/lib/errors";
import { handleApiError } from "@/lib/api";
import { validateCreateLink } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    const body = await request.json();
    const validated = validateCreateLink(body);

    const link = await db
      .insert(links)
      .values({
        userId,
        ...validated,
      })
      .returning();

    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
```

### Querying the Database

```typescript
// Server Component or API route
import { db, type Link } from "@/db";
import { eq, desc } from "drizzle-orm";

async function getUserLinks(userId: string): Promise<Link[]> {
  return db.query.links.findMany({
    where: eq(links.userId, userId),
    orderBy: desc(links.createdAt),
  });
}
```

## Enforcement & Review

All code contributions should:

1. ✅ Follow the relevant instruction document
2. ✅ Pass TypeScript strict mode without errors
3. ✅ Include proper error handling
4. ✅ Have appropriate type annotations
5. ✅ Use absolute imports with `@/`
6. ✅ Include tests for critical paths

## Questions or Ambiguity?

If the instruction docs don't cover your use case:

1. Check the existing codebase for similar patterns
2. Ask for clarification before implementing
3. Document the decision if it's a new pattern
4. Update the instruction docs with the new pattern

---

**Last Updated**: April 2026
**Version**: 1.0
**Maintainers**: Development Team
