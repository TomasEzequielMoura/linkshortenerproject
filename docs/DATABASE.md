# Database & Drizzle ORM Standards

> ORM: **Drizzle 0.45.2** | Database: **Neon (PostgreSQL)** | Migrations: **Drizzle Kit**

## Schema Definition

Define all tables in `db/schema.ts`:

```typescript
import { pgTable, text, timestamp, integer, serial } from "drizzle-orm/pg-core";

export const links = pgTable("links", {
  id: text("id").primaryKey(),
  originalUrl: text("original_url").notNull(),
  shortCode: text("short_code").notNull().unique(),
  title: text("title"),
  description: text("description"),
  clicks: integer("clicks").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  clerkId: text("clerk_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;
```

## Type Inference

Always infer types from schema instead of manual definition:

```typescript
// ✅ Infer from schema - automatically stays in sync
export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;

// Usage
async function getLink(id: string): Promise<Link | undefined> {
  return db.query.links.findFirst({ where: { id } });
}

async function createLink(data: NewLink): Promise<Link> {
  const [link] = await db.insert(links).values(data).returning();
  return link;
}
```

## Database Operations

### Query Pattern

Always type your queries:

```typescript
import { eq, like, desc } from "drizzle-orm";

// ✅ Single record queries
async function getLinkById(id: string) {
  return db.query.links.findFirst({
    where: eq(links.id, id),
  });
}

// ✅ Multiple records with filters
async function searchLinks(query: string) {
  return db.query.links.findMany({
    where: like(links.originalUrl, `%${query}%`),
    orderBy: desc(links.createdAt),
  });
}

// ✅ With pagination
async function getLinks(page: number, pageSize: number = 10) {
  return db.query.links.findMany({
    limit: pageSize,
    offset: (page - 1) * pageSize,
    orderBy: desc(links.createdAt),
  });
}
```

### Insert Pattern

```typescript
// ✅ Single insert with returning
async function createLink(data: NewLink): Promise<Link> {
  const [link] = await db.insert(links).values(data).returning();
  return link;
}

// ✅ Batch insert
async function createLinksFromArray(dataArray: NewLink[]): Promise<Link[]> {
  return db.insert(links).values(dataArray).returning();
}

// Handle generated values
async function createLinkWithId(originalUrl: string): Promise<Link> {
  const id = generateId(); // Custom UUID generator
  const shortCode = generateShortCode();

  const [link] = await db
    .insert(links)
    .values({
      id,
      originalUrl,
      shortCode,
    })
    .returning();

  return link;
}
```

### Update Pattern

```typescript
import { eq, sql } from "drizzle-orm";

// ✅ Update with returning
async function updateLink(
  id: string,
  updates: Partial<Link>,
): Promise<Link | undefined> {
  const [link] = await db
    .update(links)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(links.id, id))
    .returning();

  return link;
}

// ✅ Increment counter (clicks)
async function incrementClicks(linkId: string): Promise<void> {
  await db
    .update(links)
    .set({ clicks: sql`${links.clicks} + 1` })
    .where(eq(links.id, linkId));
}
```

### Delete Pattern

```typescript
// ✅ Delete with returning for confirmation
async function deleteLink(id: string): Promise<Link | undefined> {
  const [deleted] = await db.delete(links).where(eq(links.id, id)).returning();

  return deleted;
}
```

## Relationships

Define relationships in schema:

```typescript
import { pgTable, text, foreignKey } from "drizzle-orm/pg-core";

export const links = pgTable(
  "links",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    originalUrl: text("original_url").notNull(),
  },
  (table) => ({
    userIdFK: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
    }).onDelete("cascade"),
  }),
);

// Query with relationships
async function getUserLinks(userId: string) {
  return db.query.links.findMany({
    where: eq(links.userId, userId),
  });
}
```

## Transactions

Use transactions for multi-step operations:

```typescript
// ✅ Transaction pattern
async function transferLink(
  linkId: string,
  fromUserId: string,
  toUserId: string,
) {
  return db.transaction(async (tx) => {
    // Get link
    const link = await tx.query.links.findFirst({
      where: eq(links.id, linkId),
    });

    if (!link || link.userId !== fromUserId) {
      throw new Error("Link not found or unauthorized");
    }

    // Update link
    const [updated] = await tx
      .update(links)
      .set({ userId: toUserId })
      .where(eq(links.id, linkId))
      .returning();

    // Log transaction
    await tx.insert(auditLog).values({
      action: "link_transferred",
      linkId,
      fromUserId,
      toUserId,
    });

    return updated;
  });
}
```

## Migrations

Use Drizzle Kit for migrations:

```bash
# Generate migration
npx drizzle-kit generate

# Run migrations
npx drizzle-kit migrate

# Drop schema (dev only)
npx drizzle-kit drop
```

Configuration in `drizzle.config.ts`:

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

## Database Utils

Create helper functions in `db/index.ts`:

```typescript
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const queryClient = postgres(process.env.DATABASE_URL!);
export const db = drizzle(queryClient, { schema });

// Export commonly used utilities
export type { Link, NewLink } from "./schema";
```

## Error Handling

Handle database errors gracefully:

```typescript
import { PgError } from "drizzle-orm/pg-core";

async function createLinkSafely(data: NewLink): Promise<Link | null> {
  try {
    return await createLink(data);
  } catch (error) {
    if (error instanceof PgError && error.code === "23505") {
      // Unique constraint violation
      console.error("Short code already exists");
      return null;
    }
    throw error;
  }
}
```

## Performance Tips

- Use indexes on frequently queried columns
- Batch queries when possible
- Use pagination for large result sets
- Avoid N+1 queries - use relationships
- Cache read-heavy queries at the application level
