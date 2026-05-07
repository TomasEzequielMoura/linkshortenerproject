# Authentication & Clerk Integration Standards

> Auth Provider: **Clerk 7.0.7** | React Components: **@clerk/nextjs** | Pattern: **Middleware-based**

## Clerk Setup & Configuration

### Environment Variables

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding
```

### Layout Integration

Wrap your app with ClerkProvider in root layout:

```typescript
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

## Authentication Flows

### Middleware Protection

Protect routes in `middleware.ts`:

```typescript
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const { userId } = await auth();

  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!userId) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
  }

  // Redirect authenticated users away from sign-in
  if (request.nextUrl.pathname === "/sign-in" && userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/sign-in", "/sign-up"],
};
```

### Server-Side Auth Check

Get user info in Server Components:

```typescript
import { auth, currentUser } from '@clerk/nextjs/server';

// app/dashboard/page.tsx - Server Component
export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  const user = await currentUser();

  return (
    <div>
      <h1>Welcome, {user?.firstName}</h1>
      {/* Dashboard content */}
    </div>
  );
}
```

### Client-Side Auth Check

Use hooks in Client Components:

```typescript
'use client';

import { useUser, useAuth, SignOutButton } from '@clerk/nextjs';

export function UserProfile() {
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useAuth();

  if (!isLoaded) return <div>Loading...</div>;

  if (!isSignedIn) {
    return <div>Please sign in</div>;
  }

  return (
    <div>
      <p>{user.primaryEmailAddress?.emailAddress}</p>
      <SignOutButton />
    </div>
  );
}
```

## Protected Routes

### API Route Protection

```typescript
// app/api/links/route.ts
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch user's links
  const links = await db.query.links.findMany({
    where: eq(links.userId, userId),
  });

  return NextResponse.json(links);
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Create link for authenticated user
  const link = await db
    .insert(links)
    .values({
      userId,
      ...body,
    })
    .returning();

  return NextResponse.json(link, { status: 201 });
}
```

## User Synchronization

### Sync with Database

Create user in database on signup:

```typescript
// lib/clerk-sync.ts
import { WebhookEvent } from "@clerk/nextjs/server";

export async function handleUserCreated(event: WebhookEvent) {
  if (event.type !== "user.created") return;

  const { id, email_addresses, first_name } = event.data;

  await db.insert(users).values({
    id: id,
    clerkId: id,
    email: email_addresses[0].email_address,
    firstName: first_name,
  });
}

// app/api/webhooks/clerk/route.ts
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { handleUserCreated } from "@/lib/clerk-sync";

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error("CLERK_WEBHOOK_SECRET not found");
  }

  const wh = new Webhook(SIGNING_SECRET);
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id") || "";
  const svix_timestamp = headerPayload.get("svix-timestamp") || "";
  const svix_signature = headerPayload.get("svix-signature") || "";

  const body = await req.text();

  let evt: WebhookEvent;
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    return new Response("Error occurred", { status: 400 });
  }

  // Handle events
  if (evt.type === "user.created") {
    await handleUserCreated(evt);
  }

  return new Response("Webhook received", { status: 200 });
}
```

## Components

### Sign In / Sign Up

```typescript
import { SignIn, SignUp } from '@clerk/nextjs';

// app/sign-in/[[...sign-in]]/page.tsx
export default function SignInPage() {
  return <SignIn />;
}

// app/sign-up/[[...sign-up]]/page.tsx
export default function SignUpPage() {
  return <SignUp />;
}
```

### User Button & Navigation

```typescript
'use client';

import { UserButton } from '@clerk/nextjs';

export function Header() {
  return (
    <header>
      <nav>
        <a href="/">Home</a>
        <a href="/links">My Links</a>
      </nav>
      <UserButton afterSignOutUrl="/" />
    </header>
  );
}
```

## Session Management

### Get Session Token

Useful for making authenticated API calls to other services:

```typescript
import { auth } from "@clerk/nextjs/server";

async function makeAuthenticatedRequest() {
  const { getToken } = await auth();
  const token = await getToken();

  const response = await fetch("https://api.example.com/data", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.json();
}
```

### Check User Permissions

```typescript
import { auth } from "@clerk/nextjs/server";

export async function isUserAdmin(userId: string) {
  const user = await clerkClient.users.getUser(userId);
  return user.publicMetadata?.role === "admin";
}

// Usage in API route
const { userId } = await auth();
if (!(await isUserAdmin(userId!))) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

## Custom Claims & Metadata

Store additional user data in Clerk metadata:

```typescript
// Set metadata
await clerkClient.users.updateUser(userId, {
  publicMetadata: {
    role: "admin",
    tier: "premium",
  },
});

// Access in application
import { auth } from "@clerk/nextjs/server";

const { sessionClaims } = await auth();
const userRole = sessionClaims?.metadata?.role;
```

## Error Handling

Handle auth errors gracefully:

```typescript
import { signOut } from "@clerk/nextjs/actions";

export async function handleAuthError(error: Error) {
  if (error.message.includes("Unauthorized")) {
    await signOut();
    redirect("/sign-in");
  }

  // Log and handle other errors
  console.error("Auth error:", error);
  throw error;
}
```

## Testing

```typescript
// Mock Clerk in tests
jest.mock("@clerk/nextjs/server", () => ({
  auth: jest.fn(() => ({
    userId: "test-user-123",
  })),
}));
```
