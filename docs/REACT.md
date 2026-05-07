# React 19 & Component Standards

> React version: **19.2.4** | JSX syntax: **react-jsx** (no imports needed for JSX)

## Component Structure

### Functional Components Only

```typescript
// ✅ Functional components with typed props
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export function Button({
  label,
  onClick,
  variant = 'primary',
  disabled = false,
}: ButtonProps) {
  return (
    <button
      className={`button button--${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
```

### Props Destructuring & Typing

Always destructure props and type them with an interface:

```typescript
// ✅ Good
interface CardProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

function Card({ title, description, children }: CardProps) {
  return <div className="card">...</div>;
}

// ❌ Avoid
function Card(props) {
  return <div>{props.title}</div>;
}
```

### Default Props

Use destructuring defaults instead of `Component.defaultProps`:

```typescript
// ✅ Modern approach
function Dialog({ isOpen = false, title = 'Dialog' }: DialogProps) {
  return isOpen && <dialog>{title}</dialog>;
}

// ❌ Avoid
Dialog.defaultProps = { isOpen: false };
```

## State Management

### `useState` Best Practices

```typescript
// ✅ Single state per concept
const [shortCode, setShortCode] = useState("");
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// ❌ Don't group unrelated state
const [state, setState] = useState({
  shortCode: "",
  isLoading: false,
  error: null,
});
```

### `useEffect` Guidelines

- Always clean up subscriptions and timers
- Use dependency array correctly to avoid infinite loops
- Consider `useCallback` for stable function references

```typescript
// ✅ Good - cleanup for listeners
useEffect(() => {
  const handleResize = () => setWidth(window.innerWidth);
  window.addEventListener("resize", handleResize);

  return () => window.removeEventListener("resize", handleResize);
}, []);

// ✅ Good - specific dependencies
useEffect(() => {
  fetchLinkData(linkId);
}, [linkId]); // Re-run only when linkId changes

// ❌ Avoid - unstable dependencies
useEffect(() => {
  console.log("User:", user);
}, [user]); // If user is recreated each render, this runs every render
```

### `useCallback` for Stable References

```typescript
// ✅ Memoize callback if passed to child components
const handleDelete = useCallback((linkId: string) => {
  deleteLink(linkId).then(() => {
    setLinks(prev => prev.filter(l => l.id !== linkId));
  });
}, []);

// Pass to child components
<LinkItem key={link.id} link={link} onDelete={handleDelete} />
```

## Hooks Patterns

### Custom Hooks

Keep logic reusable with custom hooks:

```typescript
// ✅ Custom hook for API fetching
function useLink(linkId: string) {
  const [link, setLink] = useState<Link | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchLink(linkId)
      .then(setLink)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [linkId]);

  return { link, isLoading, error };
}

// Usage
function LinkDetail({ linkId }: { linkId: string }) {
  const { link, isLoading, error } = useLink(linkId);
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  return <div>{link?.originalUrl}</div>;
}
```

## Component Organization

### File Structure

```
components/
  ui/                    # Reusable UI components (buttons, inputs, etc.)
    button.tsx
    input.tsx
    card.tsx
  links/                 # Feature components
    LinkForm.tsx
    LinkItem.tsx
    LinkList.tsx
  common/                # Layout & shared components
    Navigation.tsx
    Header.tsx
    Footer.tsx
```

### Large Component Pattern

For large components, consider breaking into smaller pieces:

```typescript
// ✅ Break into logical parts
function LinkManager({ linkId }: { linkId: string }) {
  return (
    <div>
      <LinkHeader linkId={linkId} />
      <LinkPreview linkId={linkId} />
      <LinkAnalytics linkId={linkId} />
    </div>
  );
}

// ✅ Extract sub-components
function LinkHeader({ linkId }: { linkId: string }) {
  // Implementation
}
```

## Event Handling

Use proper event types from React:

```typescript
// ✅ Typed events
function FormInput() {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Submit form
  };

  return (
    <form onSubmit={handleSubmit}>
      <input onChange={handleChange} type="text" />
    </form>
  );
}
```

## Children & Slots

Type children properly:

```typescript
// ✅ Explicit children typing
interface LayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

function Layout({ children, sidebar }: LayoutProps) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}
```

## Conditional Rendering

Keep it simple and readable:

```typescript
// ✅ Ternary for simple cases
return isLoading ? <Spinner /> : <Content />;

// ✅ Logical AND for existence checks
return shouldShow && <Component />;

// ✅ Early returns for complex logic
function LinkItem({ link }: { link: Link | null }) {
  if (!link) return null;
  if (link.archived) return <ArchivedLink link={link} />;
  return <ActiveLink link={link} />;
}

// ❌ Avoid inline complex logic
return items.length > 0 && items.filter(x => x.active).map(...) ? (
  <div>...</div>
) : null;
```

## Server Components in Next.js

- Mark interactive components with `'use client'`
- Server components handle data fetching and database queries
- Pass data to client components via props

```typescript
// app/links/page.tsx - Server Component
export default async function LinksPage() {
  const links = await db.query.links.findMany();
  return <LinksList initialLinks={links} />;
}

// components/LinksList.tsx - Client Component
'use client';

export function LinksList({ initialLinks }: { initialLinks: Link[] }) {
  const [links, setLinks] = useState(initialLinks);
  return <div>...</div>;
}
```
