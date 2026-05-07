# Project Structure & Organization Standards

## Directory Architecture

```
linkshortenerproject/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page
│   ├── globals.css         # Global styles
│   ├── (auth)/             # Grouped routes for auth pages
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── layout.tsx
│   ├── (dashboard)/        # Grouped routes for authenticated pages
│   │   ├── dashboard/
│   │   ├── links/
│   │   └── layout.tsx
│   └── api/                # API routes
│       ├── links/
│       ├── analytics/
│       └── webhooks/
├── components/             # React components
│   ├── ui/                 # Reusable UI components (from shadcn)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── links/              # Feature components
│   │   ├── LinkForm.tsx
│   │   ├── LinkItem.tsx
│   │   └── LinkList.tsx
│   └── common/             # Shared layout components
│       ├── Header.tsx
│       ├── Navigation.tsx
│       └── Footer.tsx
├── db/                     # Database configuration
│   ├── index.ts            # Database client instance
│   ├── schema.ts           # Table definitions
│   └── migrations/         # Generated migrations
├── lib/                    # Utility functions
│   ├── utils.ts            # Common utilities
│   ├── links.ts            # Link-related helpers
│   └── auth.ts             # Auth utilities
├── public/                 # Static assets
├── docs/                   # Instruction files (this structure)
├── .github/                # GitHub config (CI/CD)
├── drizzle.config.ts       # Drizzle ORM config
├── next.config.ts          # Next.js config
├── tailwind.config.ts      # Tailwind CSS config
├── tsconfig.json           # TypeScript config
├── eslint.config.mjs       # ESLint config
├── postcss.config.mjs      # PostCSS config
├── package.json            # Dependencies
└── middleware.ts           # Next.js middleware (auth, etc.)
```

## File Naming Conventions

### React Components

- **PascalCase** for component files: `Button.tsx`, `LinkForm.tsx`
- One component per file (unless small related variations)
- Index files only for exporting multiple components:

```typescript
// components/ui/index.ts
export { Button } from "./button";
export { Input } from "./input";
export { Card, CardHeader, CardContent } from "./card";
```

### Utilities & Helpers

- **camelCase** for utility files: `utils.ts`, `linkHelpers.ts`, `authUtils.ts`
- Group related utilities in dedicated files

### API Routes

- **Descriptive names** following resource pattern:
  - `app/api/links/route.ts` - CRUD operations
  - `app/api/links/[id]/route.ts` - Single resource
  - `app/api/links/[id]/stats/route.ts` - Nested resource

## Module Organization

### Feature Modules

Group related files by feature:

```
components/
├── links/
│   ├── LinkForm.tsx        # Form to create/edit
│   ├── LinkItem.tsx        # Single link display
│   ├── LinkList.tsx        # List of links
│   ├── LinkPreview.tsx     # QR/preview
│   └── index.ts            # Re-export
├── analytics/
│   ├── AnalyticsDashboard.tsx
│   ├── ClickChart.tsx
│   └── index.ts
```

### Shared Code Placement

| Type                        | Location                                           |
| --------------------------- | -------------------------------------------------- |
| Reusable React components   | `components/ui/` or `components/common/`           |
| Feature-specific components | `components/[feature]/`                            |
| TypeScript types/interfaces | In the component file, or `lib/types.ts` if shared |
| API helpers                 | `lib/api.ts`                                       |
| Database queries            | `lib/db.ts` or `lib/[feature].ts`                  |
| Constants                   | `lib/constants.ts`                                 |
| Formatters/validators       | `lib/utils.ts`                                     |

## Import Paths

Always use absolute imports with the `@/` alias:

```typescript
// ✅ Absolute imports
import { Button } from "@/components/ui/button";
import { LinkForm } from "@/components/links";
import { getLinkById } from "@/lib/links";
import type { Link } from "@/db/schema";

// ❌ Avoid relative imports
import { Button } from "../../../components/ui/button";
```

Configured in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Environment Variables

### Categories

- **Public variables** (prefix `NEXT_PUBLIC_`): Client-side safe
- **Secret variables**: Server-only, never expose to client
- **Database**: Connection strings
- **Third-party APIs**: Keys and endpoints

### Structure

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in

# Database
DATABASE_URL=postgresql://user:password@host/db

# API
NEXT_PUBLIC_API_URL=http://localhost:3000
API_SECRET_KEY=secret_...

# Features
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

## Type Definitions

### Schema Types

Import types from database schema:

```typescript
// ✅ Import inferred types from schema
import type { Link, NewLink } from "@/db/schema";

function handleLink(link: Link) {
  console.log(link.shortCode);
}
```

### Custom Types

Create in `lib/types.ts` if used across multiple features:

```typescript
// lib/types.ts
export interface ApiResponse<T> {
  data: T;
  status: number;
  timestamp: Date;
}

export type SortOrder = "asc" | "desc";
```

### Component Props

Define props interfaces in the component file:

```typescript
// components/links/LinkItem.tsx
interface LinkItemProps {
  link: Link;
  onDelete?: (id: string) => void;
  onEdit?: (link: Link) => void;
}

export function LinkItem({ link, onDelete, onEdit }: LinkItemProps) {
  // Component implementation
}
```

## Constants

Centralize constants in `lib/constants.ts`:

```typescript
// lib/constants.ts
export const APP_NAME = "Link Shortener";
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  LINKS: "/links",
  SETTINGS: "/settings",
} as const;

export const LINK_GENERATION = {
  MIN_LENGTH: 4,
  MAX_LENGTH: 12,
  CHARS: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
} as const;

export const API_LIMITS = {
  LINKS_PER_PAGE: 20,
  MAX_URLS_PER_USER: 10000,
  RATE_LIMIT_REQUESTS: 100,
  RATE_LIMIT_WINDOW_MS: 60000,
} as const;
```

## Exports

### Re-export Index Files

For commonly imported groups:

```typescript
// components/ui/index.ts
export { Button } from "./button";
export { Input } from "./input";
export { Card, CardHeader, CardContent } from "./card";

// Usage
import { Button, Input, Card } from "@/components/ui";
```

### Avoid Circular Imports

- One component per feature folder should be the main export
- Other components are internal only
- Use explicit imports rather than `*` exports

## Comments & Documentation

- Use JSDoc for exported functions and components
- Keep comments concise and actionable

```typescript
/**
 * Generates a URL-safe short code for link shortening
 * @param length - Length of the code (default: 6)
 * @returns A random alphanumeric short code
 */
export function generateShortCode(length: number = 6): string {
  // Implementation
}
```
