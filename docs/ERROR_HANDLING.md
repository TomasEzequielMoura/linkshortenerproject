# Error Handling & Validation Standards

## Error Classes

Create typed error classes in `lib/errors.ts`:

```typescript
// lib/errors.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 400, details);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(`${resource} not found${id ? ` (${id})` : ""}`, 404);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Forbidden") {
    super(message, 403);
    this.name = "ForbiddenError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 409, details);
    this.name = "ConflictError";
  }
}
```

## API Error Responses

### Standardized Response Format

```typescript
// lib/api.ts
import { NextResponse } from "next/server";
import { AppError } from "./errors";

interface ErrorResponse {
  error: string;
  statusCode: number;
  details?: Record<string, unknown>;
  timestamp: string;
}

export function handleApiError(error: unknown) {
  // Log error
  console.error("API Error:", error);

  // Handle known app errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        statusCode: error.statusCode,
        details: error.details,
        timestamp: new Date().toISOString(),
      } as ErrorResponse,
      { status: error.statusCode },
    );
  }

  // Handle validation errors
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      {
        error: "Invalid request payload",
        statusCode: 400,
        timestamp: new Date().toISOString(),
      } as ErrorResponse,
      { status: 400 },
    );
  }

  // Default 500 error
  return NextResponse.json(
    {
      error: "Internal server error",
      statusCode: 500,
      timestamp: new Date().toISOString(),
    } as ErrorResponse,
    { status: 500 },
  );
}
```

### Using in API Routes

```typescript
// app/api/links/route.ts
import { handleApiError, ValidationError } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.originalUrl) {
      throw new ValidationError("originalUrl is required", {
        field: "originalUrl",
      });
    }

    const link = await createLink(body);
    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      throw new UnauthorizedError();
    }

    const links = await getUserLinks(userId);
    return NextResponse.json(links);
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Input Validation

### Schema Validation

Use Zod for runtime schema validation:

```typescript
// lib/validation.ts
import { z } from "zod";

export const createLinkSchema = z.object({
  originalUrl: z.string().url("Invalid URL format"),
  shortCode: z.string().min(4).max(12).optional(),
  title: z.string().max(255).optional(),
  description: z.string().max(500).optional(),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const updateLinkSchema = createLinkSchema.partial();

// Safe parsing function
export function validateCreateLink(data: unknown) {
  const result = createLinkSchema.safeParse(data);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    throw new ValidationError("Invalid link data", errors);
  }

  return result.data;
}
```

### Using Validation

```typescript
import { validateCreateLink, type CreateLinkInput } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const linkData = validateCreateLink(body);

    // Validated data is now typed as CreateLinkInput
    const link = await createLink(linkData);
    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Client-Side Error Handling

### Form Validation

```typescript
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { createLinkSchema, type CreateLinkInput } from '@/lib/validation';

export function LinkForm() {
  const [apiError, setApiError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<CreateLinkInput>();

  async function onSubmit(data: CreateLinkInput) {
    setApiError(null);

    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create link');
      }

      const link = await response.json();
      // Handle success
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'An error occurred');
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {apiError && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {apiError}
        </div>
      )}

      <div className="mb-4">
        <input
          {...register('originalUrl', { required: 'URL is required' })}
          type="url"
          placeholder="https://example.com"
        />
        {errors.originalUrl && (
          <span className="text-red-600 text-sm">{errors.originalUrl.message}</span>
        )}
      </div>

      <button type="submit">Create Link</button>
    </form>
  );
}
```

## Database Error Handling

```typescript
import { ConflictError, AppError } from "@/lib/errors";

export async function createLinkSafe(data: CreateLinkInput): Promise<Link> {
  try {
    return await db.insert(links).values(data).returning();
  } catch (error) {
    // Handle unique constraint violation
    if (error instanceof PgError && error.code === "23505") {
      throw new ConflictError("Short code already exists", {
        field: "shortCode",
      });
    }

    // Handle foreign key violation
    if (error instanceof PgError && error.code === "23503") {
      throw new NotFoundError("Referenced record");
    }

    throw error;
  }
}
```

## Try-Catch Patterns

### API Routes

```typescript
export async function POST(request: NextRequest) {
  try {
    // Business logic
  } catch (error) {
    return handleApiError(error);
  }
}
```

### Server Components

```typescript
async function UserLinksPage() {
  try {
    const links = await getLinks();
    return <LinksList links={links} />;
  } catch (error) {
    return <ErrorBoundary error={error} />;
  }
}
```

### Client Components

```typescript
'use client';

export function LinkForm() {
  const [error, setError] = useState<Error | null>(null);

  async function handleSubmit() {
    try {
      setError(null);
      await submitForm();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    }
  }

  if (error) {
    return <ErrorAlert error={error} />;
  }

  return <form onSubmit={handleSubmit}>...</form>;
}
```

## Logging

Implement structured logging:

```typescript
// lib/logger.ts
type LogLevel = "info" | "warn" | "error" | "debug";

function log(level: LogLevel, message: string, data?: unknown) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data || "");
}

export const logger = {
  info: (msg: string, data?: unknown) => log("info", msg, data),
  warn: (msg: string, data?: unknown) => log("warn", msg, data),
  error: (msg: string, error?: unknown) => log("error", msg, error),
  debug: (msg: string, data?: unknown) => log("debug", msg, data),
};

// Usage
try {
  const link = await createLink(data);
  logger.info("Link created", { linkId: link.id });
} catch (error) {
  logger.error("Failed to create link", error);
}
```
