# Next.js 16 Standards & Guidelines

> **CRITICAL**: Next.js 16.2.1 contains **breaking changes** from earlier versions. Always check `node_modules/next/dist/docs/` for current APIs before writing code. Heed all deprecation notices.

## App Router & File Structure

- **Use App Router** (not Pages Router). All routes must be in `/app` directory.
- Route organization: `app/[feature]/[action]/page.tsx` or `app/[route]/page.tsx`
- Layouts: Use `layout.tsx` files for shared UI across multiple routes
- Metadata: Use `metadata` export for page titles and meta tags in `page.tsx` or `layout.tsx`

```typescript
// app/page.tsx
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Link Shortener',
};

export default function Home() {
  return <main>...</main>;
}
```

## Server vs Client Components

- **Default: Server Components** - use server components unless you need interactivity
- **Client Components**: Mark with `'use client'` at top of file (only when needed for interactivity)
- Never pass Server Component refs or complex objects to Client Components
- Use `async` in Server Components for data fetching

```typescript
// Server Component (default)
export default async function Page() {
  const data = await fetchData();
  return <div>{data}</div>;
}

// Client Component
'use client';

import { useState } from 'react';

export default function InteractiveButton() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

## API Routes

- API routes use `route.ts` (not `route.js`)
- Located in `app/api/[route]/route.ts`
- Export named functions: `export async function GET()`, `POST()`, etc.
- Always handle errors and return proper status codes

```typescript
// app/api/links/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Process request
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
```

## Data Fetching

- **Prefer Server Components** for data fetching - they have direct database access
- Use `fetch()` with revalidation options:
  - `revalidate: 0` for dynamic (real-time)
  - `revalidate: 60` for 1-minute cache
  - `revalidate: false` for ISR
- Cache routes with `export const revalidate = 60;` at top of file

```typescript
export const revalidate = 60; // Revalidate every 60 seconds

async function fetchLinks() {
  const response = await fetch("http://localhost:3000/api/links", {
    next: { revalidate: 60 },
  });
  return response.json();
}
```

## Environment Variables

- Public variables: prefix with `NEXT_PUBLIC_`
- Private variables: no prefix (server-only)
- All variables must be in `.env.local`
- Type safety: Consider using `process.env` with TypeScript assertions

```typescript
// OK - public
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// Server only
const dbSecret = process.env.DATABASE_URL;
```

## Dynamic Routes & Params

- Use `params` prop in page/layout components for dynamic segments
- Use `searchParams` for query parameters
- Generate static params with `generateStaticParams()` for optimization

```typescript
// app/links/[id]/page.tsx
interface Props {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function LinkPage({ params, searchParams }: Props) {
  return <div>{params.id}</div>;
}
```

## Middleware

- Place `middleware.ts` in project root or `src/` directory
- Use for authentication, redirects, or request modification
- Pattern matching with `matcher` config

```typescript
// middleware.ts
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // Add custom logic here
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
```

## Performance & Optimization

- Use `<Image>` component from `next/image` (not `<img>`)
- Lazy load components with `dynamic()` from `next/dynamic`
- Use `next/font` for font optimization
- Enable compression in `next.config.ts`

## Deployment Considerations

- Build command: `npm run build`
- Start command: `npm run start`
- Ensure all environment variables are set in production
- Database migrations must run before deployment
