# TypeScript Standards & Guidelines

> Target: **ES2017** | Strict mode: **enabled** | Module: **esnext**

## Strict Mode Requirements

All TypeScript files must compile with `strict: true`. This includes:

- `noImplicitAny` - always type function parameters and return values
- `strictNullChecks` - handle null/undefined explicitly
- `strictFunctionTypes` - strict function type checking
- `noImplicitThis` - explicit `this` typing

## Type Definitions

### Always Explicit

```typescript
// ✅ Good - explicit return type
function getLinkById(id: string): Promise<Link | null> {
  return db.query.links.findFirst({ where: { id } });
}

// ❌ Bad - implicit return type
function getLinkById(id: string) {
  return db.query.links.findFirst({ where: { id } });
}
```

### Use Interfaces Over Types

Prefer `interface` for object shapes, `type` for unions and tuples:

```typescript
// ✅ Interfaces for object contracts
interface Link {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: Date;
}

interface LinkCreateInput {
  originalUrl: string;
}

// ✅ Types for unions/literals
type SortOrder = "asc" | "desc";
type Response<T> =
  | { success: true; data: T }
  | { success: false; error: string };
```

### Generics for Reusability

```typescript
// ✅ Generic response wrapper
interface ApiResponse<T> {
  data: T;
  status: number;
  timestamp: Date;
}

async function fetchData<T>(url: string): Promise<ApiResponse<T>> {
  const response = await fetch(url);
  return response.json();
}
```

## Function Typing

```typescript
// ✅ Complete typing
async function updateLink(
  id: string,
  updates: Partial<Link>,
): Promise<Link | null> {
  return db.update(links).set(updates).where(eq(links.id, id)).returning();
}

// Arrow functions
const calculateShortenedUrl = (originalUrl: string): string => {
  return `https://short.link/${generateCode()}`;
};

// Callbacks with explicit types
function onLinkCreated(callback: (link: Link) => void): void {
  // Implementation
}
```

## Enums vs Union Types

Prefer union types over enums for better tree-shaking:

```typescript
// ✅ Preferred
type LinkStatus = "active" | "inactive" | "archived";
type SortDirection = "asc" | "desc";

// Avoid unless numeric enums needed
enum Status {
  Active = 0,
  Inactive = 1,
}
```

## Utility Types

Use TypeScript's built-in utility types:

```typescript
// Partial - all properties optional
type PartialLink = Partial<Link>;

// Pick - select specific properties
type LinkPreview = Pick<Link, "shortCode" | "originalUrl">;

// Omit - exclude properties
type LinkWithoutId = Omit<Link, "id">;

// Record - key-value mapping
type LinkStats = Record<string, number>;

// Readonly - immutable
type ReadonlyLink = Readonly<Link>;
```

## Error Handling

Use typed errors instead of throwing strings:

```typescript
class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number,
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

// ✅ Use typed errors
throw new AppError("Link not found", 404, { linkId: id });
```

## Module Imports

Use absolute imports with `@/` alias:

```typescript
// ✅ Absolute imports (configured in tsconfig.json)
import { Link } from "@/db/schema";
import { fetchLink } from "@/lib/links";
import Button from "@/components/ui/button";

// ❌ Avoid relative imports for project files
import { Link } from "../../../db/schema";
```

## Avoid Any

Never use `any` - use `unknown` and narrow types if needed:

```typescript
// ❌ Never
function process(data: any) {
  return data.value;
}

// ✅ Use unknown
function process(data: unknown): string {
  if (typeof data === "object" && data !== null && "value" in data) {
    return String(data.value);
  }
  throw new Error("Invalid data");
}
```

## Const Assertions

Use `as const` for literal types:

```typescript
// ✅ Literal types
const ROUTES = {
  HOME: "/",
  LINKS: "/links",
  SETTINGS: "/settings",
} as const;

type RouteKey = keyof typeof ROUTES;
```

## CommonJS vs ESM

Use ES modules throughout:

```typescript
// ✅ ES modules
import { db } from "@/db";
import type { Link } from "@/db/schema";
export const getLinkStats = async (id: string) => {
  /* ... */
};

// ❌ Avoid CommonJS
const db = require("@/db");
module.exports = { getLinkStats };
```
