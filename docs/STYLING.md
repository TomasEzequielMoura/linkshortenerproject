# Styling & Tailwind CSS Standards

> CSS Framework: **Tailwind CSS 4** | PostCSS: **4** | Component Library: **shadcn**

## Tailwind Configuration

All styling uses Tailwind's utility-first approach. Configuration in `tailwind.config.ts`:

```typescript
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3B82F6",
        secondary: "#10B981",
      },
      spacing: {
        safe: "1rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

## Utility Classes

### Spacing & Layout

```typescript
// ✅ Use Tailwind spacing utilities
<div className="p-4 m-2 w-full h-screen">
  <div className="flex gap-4 justify-between items-center">
    <h1 className="text-2xl font-bold">Title</h1>
  </div>
</div>

// ✅ Responsive spacing
<div className="p-2 sm:p-4 md:p-6 lg:p-8">
  Content
</div>
```

### Responsive Design

Use Tailwind breakpoints (mobile-first):

```typescript
// ✅ Mobile-first responsive
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// ✅ Hide/show at breakpoints
<div className="hidden md:block">
  Desktop navigation
</div>
<div className="md:hidden">
  Mobile navigation
</div>
```

### Colors & Backgrounds

```typescript
// ✅ Semantic color usage
<button className="bg-blue-600 hover:bg-blue-700 text-white rounded">
  Primary Action
</button>

<button className="bg-gray-200 hover:bg-gray-300 text-gray-900 rounded">
  Secondary Action
</button>

// ✅ Danger/destructive actions
<button className="bg-red-600 hover:bg-red-700 text-white">
  Delete
</button>
```

## Component Styling Pattern

Use `clsx` or `classnames` for conditional classes:

```typescript
import clsx from 'clsx';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  className,
  ...props
}: ButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={clsx(
        // Base styles
        'font-semibold rounded transition-colors',
        // Size variants
        {
          'px-2 py-1 text-sm': size === 'sm',
          'px-4 py-2 text-base': size === 'md',
          'px-6 py-3 text-lg': size === 'lg',
        },
        // Color variants
        {
          'bg-blue-600 hover:bg-blue-700 text-white': variant === 'primary',
          'bg-gray-200 hover:bg-gray-300 text-gray-900': variant === 'secondary',
          'bg-red-600 hover:bg-red-700 text-white': variant === 'danger',
        },
        // Disabled state
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      disabled={disabled}
      {...props}
    />
  );
}
```

## shadcn Components

Use shadcn for pre-built accessible components:

```typescript
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

// ✅ Use shadcn components
<Card>
  <CardHeader>
    <CardTitle>Link Preview</CardTitle>
  </CardHeader>
  <CardContent>
    <p>Your shortened link</p>
  </CardContent>
</Card>
```

### Installing shadcn Components

```bash
# Add a component
npx shadcn@latest add button

# Add multiple components
npx shadcn@latest add dialog input form
```

## Dark Mode

Tailwind supports dark mode with `dark:` prefix:

```typescript
// ✅ Dark mode support
<div className="bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100">
  <h1 className="text-lg dark:text-xl">Title</h1>
</div>

// ✅ Enable dark mode in tailwind.config.ts
export default {
  darkMode: 'class', // or 'media'
  // ...
}
```

## Custom CSS

Only use custom CSS for truly unique styles. Prefer Tailwind utilities:

```css
/* app/globals.css */
@import "tailwindcss";

/* Only add custom styles when necessary */
@layer components {
  .link-badge {
    @apply inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium;
  }
}

@layer utilities {
  .truncate-2 {
    @apply line-clamp-2;
  }
}
```

## Typography

```typescript
// ✅ Text sizes
<h1 className="text-4xl font-bold">Main Title</h1>
<h2 className="text-2xl font-semibold">Subtitle</h2>
<h3 className="text-xl font-semibold">Section</h3>
<p className="text-base">Body text</p>
<span className="text-sm text-gray-600">Small text</span>

// ✅ Font weights
<p className="font-thin">Thin</p>
<p className="font-normal">Normal</p>
<p className="font-semibold">Semibold</p>
<p className="font-bold">Bold</p>
```

## Flexbox & Grid

```typescript
// ✅ Flexbox layouts
<div className="flex items-center justify-between gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// ✅ Grid layouts
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// ✅ Flex direction
<div className="flex flex-col gap-2">
  <input type="text" />
  <textarea />
  <button>Submit</button>
</div>
```

## Common Patterns

### Card Component

```typescript
// ✅ Standard card
<div className="bg-white dark:bg-slate-900 rounded-lg shadow p-6">
  <h3 className="text-lg font-semibold mb-2">Title</h3>
  <p className="text-gray-600 dark:text-gray-400">Description</p>
</div>
```

### Form Layout

```typescript
<form className="space-y-4">
  <div>
    <label className="block text-sm font-medium mb-2">Email</label>
    <input
      type="email"
      className="w-full px-3 py-2 border border-gray-300 rounded-md"
    />
  </div>
  <div>
    <label className="block text-sm font-medium mb-2">Message</label>
    <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" />
  </div>
  <button className="bg-blue-600 text-white px-4 py-2 rounded-md">
    Submit
  </button>
</form>
```

### Loading State

```typescript
<div className="flex items-center justify-center gap-2">
  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
  <span>Loading...</span>
</div>
```

## Performance Tips

- Minimize custom CSS
- Use Tailwind's built-in optimizations
- Avoid inline styles
- Leverage CSS classes for reuse
