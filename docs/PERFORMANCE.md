# Performance & Optimization Guidelines

## Next.js Optimization

### Image Optimization

Always use `<Image>` component from `next/image`:

```typescript
import Image from 'next/image';

// ✅ Optimized image
<Image
  src="/logo.png"
  alt="Logo"
  width={200}
  height={200}
  priority={false}
/>

// ❌ Unoptimized
<img src="/logo.png" alt="Logo" />
```

### Font Optimization

Use `next/font` for font loading:

```typescript
// app/layout.tsx
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });
const mono = JetBrains_Mono({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
```

### Dynamic Imports

Lazy load components not needed on initial render:

```typescript
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('@/components/heavy'), {
  loading: () => <div>Loading...</div>,
});

export function Page() {
  return <HeavyComponent />;
}
```

### Route Segment Config

Use route config for caching strategy:

```typescript
// Revalidate every 60 seconds
export const revalidate = 60;

// Disable caching (dynamic)
export const revalidate = 0;

// ISR - revalidate on demand
export const revalidate = false;

export default async function Page() {
  // Page content
}
```

## React Performance

### Memoization

Use `React.memo` for expensive components:

```typescript
// ✅ Memoize components that receive same props frequently
const LinkItem = React.memo(function LinkItem({ link }: { link: Link }) {
  return (
    <div>
      <a href={link.originalUrl}>{link.shortCode}</a>
    </div>
  );
});

// ✅ Use useCallback for stable callbacks
const handleDelete = useCallback((id: string) => {
  deleteLink(id);
}, []);

// ✅ Use useMemo for expensive computations
const sortedLinks = useMemo(() => {
  return [...links].sort((a, b) => b.clicks - a.clicks);
}, [links]);
```

### Avoid Unnecessary Renders

```typescript
// ❌ Inline object creates new reference each render
function Component() {
  return <Child style={{ color: 'red' }} />;
}

// ✅ Extract to constant
const styles = { color: 'red' };
function Component() {
  return <Child style={styles} />;
}

// ❌ Inline functions
<button onClick={() => handleClick(id)}>Delete</button>

// ✅ Use useCallback
const handleDelete = useCallback((id: string) => {
  deleteLink(id);
}, []);
<button onClick={() => handleDelete(id)}>Delete</button>
```

### Virtual Lists

For long lists, use virtual scrolling:

```typescript
// Use a library like react-window for large lists
import { FixedSizeList as List } from 'react-window';

function LinksList({ links }: { links: Link[] }) {
  return (
    <List
      height={600}
      itemCount={links.length}
      itemSize={50}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          <LinkItem link={links[index]} />
        </div>
      )}
    </List>
  );
}
```

## Database Performance

### Query Optimization

- Use specific columns in `SELECT`
- Add indexes to frequently queried fields
- Use pagination for large result sets

```typescript
// ✅ Select specific columns
const links = await db
  .select({ id: links.id, shortCode: links.shortCode })
  .from(links)
  .limit(10);

// ✅ Use indexes
export const links = pgTable(
  "links",
  {
    id: text("id").primaryKey(),
    shortCode: text("short_code").notNull().unique(),
    userId: text("user_id").notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
  }),
);

// ✅ Pagination
async function getLinks(page: number, pageSize: number = 20) {
  return db.query.links.findMany({
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
}
```

### Batch Operations

```typescript
// ✅ Batch inserts
async function createLinksFromArray(items: NewLink[]) {
  return db.insert(links).values(items).returning();
}

// ✅ Batch updates
async function updateLinksStatus(ids: string[]) {
  await db.update(links).set({ archived: true }).where(inArray(links.id, ids));
}
```

### Caching Strategy

```typescript
// ✅ Cache read-heavy queries
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const cache = new Map<string, { data: any; expires: number }>();

async function getCachedLink(linkId: string): Promise<Link | null> {
  const cached = cache.get(linkId);

  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  const link = await db.query.links.findFirst({
    where: eq(links.id, linkId),
  });

  if (link) {
    cache.set(linkId, { data: link, expires: Date.now() + CACHE_TTL });
  }

  return link || null;
}
```

## API Performance

### Compression

Enable in `next.config.ts`:

```typescript
const nextConfig = {
  compress: true,
};

export default nextConfig;
```

### Request Deduplication

```typescript
// ✅ Deduplicate concurrent requests
const pendingRequests = new Map<string, Promise<any>>();

export async function fetchLinkWithDedup(linkId: string) {
  const cacheKey = `link:${linkId}`;

  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  const promise = db.query.links.findFirst({
    where: eq(links.id, linkId),
  });

  pendingRequests.set(cacheKey, promise);

  try {
    return await promise;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}
```

## Bundle Size Optimization

### Tree-shaking

```typescript
// ✅ Use named exports for tree-shaking
export const getLink = async (id: string) => {
  /* ... */
};
export const deleteLink = async (id: string) => {
  /* ... */
};

// ❌ Avoid default exports of objects
export default {
  getLink,
  deleteLink,
};
```

### Code Splitting

```typescript
// ✅ Automatic code splitting with dynamic imports
const AdminPanel = dynamic(() => import('@/components/admin'), {
  loading: () => <div>Loading admin panel...</div>,
});
```

## Monitoring & Metrics

### Core Web Vitals

Monitor in production:

```typescript
// lib/metrics.ts
export function reportWebVitals(metric: any) {
  const body = JSON.stringify(metric);
  // Send to analytics service
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/metrics", body);
  } else {
    fetch("/api/metrics", { body, method: "POST" });
  }
}

// app/layout.tsx
import { reportWebVitals } from "@/lib/metrics";

export function RootLayout() {
  useEffect(() => {
    // reportWebVitals will be called automatically
  }, []);
}
```

### Performance Budgets

Set in `next.config.ts`:

```typescript
const nextConfig = {
  experimental: {
    turbopack: true,
  },
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
};

export default nextConfig;
```
