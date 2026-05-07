# API Design & REST Standards

## REST Principles

### Resource-Based URLs

```typescript
// ✅ Resource-based endpoints
GET /api/links              // List all links
GET /api/links/123          // Get specific link
POST /api/links             // Create new link
PUT /api/links/123          // Update link
DELETE /api/links/123       // Delete link

// ❌ Avoid action-based endpoints
GET /api/getLinks
POST /api/createLink
GET /api/deleteLink?id=123
```

### HTTP Methods

| Method | Purpose           | Idempotent | Safe |
| ------ | ----------------- | ---------- | ---- |
| GET    | Retrieve resource | Yes        | Yes  |
| POST   | Create resource   | No         | No   |
| PUT    | Replace resource  | Yes        | No   |
| PATCH  | Partial update    | No         | No   |
| DELETE | Remove resource   | Yes        | No   |

## API Route Structure

### Single Resource

```typescript
// app/api/links/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, links } from "@/db";
import { NotFoundError, UnauthorizedError } from "@/lib/errors";
import { handleApiError } from "@/lib/api";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const link = await db.query.links.findFirst({
      where: eq(links.id, params.id),
    });

    if (!link) {
      throw new NotFoundError("Link", params.id);
    }

    return NextResponse.json(link);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    const body = await request.json();

    const [updated] = await db
      .update(links)
      .set(body)
      .where(eq(links.id, params.id))
      .returning();

    if (!updated) {
      throw new NotFoundError("Link", params.id);
    }

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    const [deleted] = await db
      .delete(links)
      .where(eq(links.id, params.id))
      .returning();

    if (!deleted) {
      throw new NotFoundError("Link", params.id);
    }

    return NextResponse.json(deleted);
  } catch (error) {
    return handleApiError(error);
  }
}
```

### Collection Resource

```typescript
// app/api/links/route.ts
import { desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    // Pagination
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "20");

    // Search/filter
    const search = url.searchParams.get("search");

    const links = await db.query.links.findMany({
      where: search ? like(links.originalUrl, `%${search}%`) : undefined,
      orderBy: desc(links.createdAt),
      limit,
      offset: (page - 1) * limit,
    });

    return NextResponse.json({
      data: links,
      pagination: {
        page,
        limit,
        total: links.length,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) throw new UnauthorizedError();

    const body = await request.json();
    const validated = validateCreateLink(body);

    const [link] = await db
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

## Request Handling

### Query Parameters

```typescript
// app/api/links/route.ts
export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  // Pagination
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
  const limit = Math.min(100, parseInt(url.searchParams.get("limit") || "20"));

  // Filtering
  const sortBy = url.searchParams.get("sortBy") || "createdAt";
  const order = url.searchParams.get("order") === "asc" ? "asc" : "desc";

  // Search
  const search = url.searchParams.get("q");

  // Build query
  // ...
}
```

### Request Body

```typescript
export async function POST(request: NextRequest) {
  try {
    // Validate Content-Type
    const contentType = request.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      throw new ValidationError("Content-Type must be application/json");
    }

    const body = await request.json();
    const validated = validateCreateLink(body);

    // Create resource
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Response Format

### Success Response

```typescript
interface SuccessResponse<T> {
  data: T;
  status: number;
  timestamp: string;
}

// Single resource
return NextResponse.json({
  data: link,
  status: 200,
  timestamp: new Date().toISOString(),
});

// Collection with pagination
return NextResponse.json({
  data: links,
  pagination: {
    page: 1,
    limit: 20,
    total: 150,
  },
  status: 200,
  timestamp: new Date().toISOString(),
});
```

### Error Response

```typescript
interface ErrorResponse {
  error: string;
  statusCode: number;
  details?: Record<string, unknown>;
  timestamp: string;
}

return NextResponse.json(
  {
    error: "Invalid input",
    statusCode: 400,
    details: {
      field: "originalUrl",
      message: "Must be valid URL",
    },
    timestamp: new Date().toISOString(),
  },
  { status: 400 },
);
```

## Status Codes

| Code | Usage                                          |
| ---- | ---------------------------------------------- |
| 200  | OK - Request successful                        |
| 201  | Created - Resource created                     |
| 204  | No Content - Success, no response body         |
| 400  | Bad Request - Invalid input                    |
| 401  | Unauthorized - Not authenticated               |
| 403  | Forbidden - Not authorized                     |
| 404  | Not Found - Resource not found                 |
| 409  | Conflict - Resource conflict (e.g., duplicate) |
| 500  | Server Error - Unexpected error                |

## Authentication & Authorization

```typescript
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const { userId } = await auth();
    if (!userId) {
      throw new UnauthorizedError();
    }

    // Check authorization
    const link = await getLink(params.id);
    if (link.userId !== userId) {
      throw new ForbiddenError("Cannot access this resource");
    }

    return NextResponse.json(link);
  } catch (error) {
    return handleApiError(error);
  }
}
```

## Rate Limiting

```typescript
// lib/rate-limit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "1 h"),
});

export async function checkRateLimit(identifier: string) {
  const { success } = await ratelimit.limit(identifier);
  return success;
}

// Usage in API route
export async function POST(request: NextRequest) {
  const { userId } = await auth();

  const allowed = await checkRateLimit(userId!);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  // Handle request
}
```

## API Documentation

### OpenAPI/Swagger

```typescript
/**
 * @swagger
 * /api/links:
 *   get:
 *     summary: Get user's links
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of links
 */
export async function GET(request: NextRequest) {
  // Implementation
}
```

## Versioning

For major breaking changes, use versioning:

```typescript
// app/api/v1/links/route.ts
// app/api/v2/links/route.ts

// Deprecation headers
response.headers.set("Deprecation", "true");
response.headers.set(
  "Sunset",
  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString(),
);
```

## CORS

Configure CORS if needed:

```typescript
// middleware.ts or API route
const allowedOrigins = ["https://example.com", "https://app.example.com"];

function setCorsHeaders(response: NextResponse, origin?: string) {
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
  }
  return response;
}
```
