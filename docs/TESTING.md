# Testing Standards & Strategies

## Testing Setup

### Test Framework Configuration

Install testing dependencies:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
npm install --save-dev @types/jest ts-jest
```

Jest configuration in `jest.config.js`:

```javascript
const nextJest = require("next/jest");

const createJestConfig = nextJest({
  dir: "./",
});

const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: ["**/__tests__/**/*.[jt]s?(x)", "**/?(*.)+(spec|test).[jt]s?(x)"],
};

module.exports = createJestConfig(customJestConfig);
```

### Test Setup File

Create `jest.setup.js`:

```javascript
import "@testing-library/jest-dom";

// Mock environment variables
process.env.NEXT_PUBLIC_API_URL = "http://localhost:3000";
```

## Unit Testing

### Component Tests

```typescript
// components/ui/button.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './button';

describe('Button', () => {
  it('renders with label', () => {
    render(<Button label="Click me" onClick={() => {}} />);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick handler when clicked', async () => {
    const handleClick = jest.fn();
    render(<Button label="Click" onClick={handleClick} />);

    await userEvent.click(screen.getByText('Click'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders as disabled when disabled prop is true', () => {
    render(<Button label="Disabled" onClick={() => {}} disabled />);
    expect(screen.getByText('Disabled')).toBeDisabled();
  });

  it('applies correct variant class', () => {
    const { container } = render(
      <Button label="Secondary" onClick={() => {}} variant="secondary" />
    );
    expect(container.querySelector('button')).toHaveClass('button--secondary');
  });
});
```

### Utility Function Tests

```typescript
// lib/links.test.ts
import { generateShortCode, validateUrl } from "./links";

describe("Link Utilities", () => {
  describe("generateShortCode", () => {
    it("generates code of correct length", () => {
      const code = generateShortCode(6);
      expect(code).toHaveLength(6);
    });

    it("generates alphanumeric code", () => {
      const code = generateShortCode();
      expect(/^[a-zA-Z0-9]+$/).test(code);
    });

    it("generates unique codes", () => {
      const codes = new Set([
        generateShortCode(),
        generateShortCode(),
        generateShortCode(),
      ]);
      expect(codes.size).toBe(3);
    });
  });

  describe("validateUrl", () => {
    it("accepts valid URLs", () => {
      expect(validateUrl("https://example.com")).toBe(true);
      expect(validateUrl("http://example.com/path")).toBe(true);
    });

    it("rejects invalid URLs", () => {
      expect(validateUrl("not a url")).toBe(false);
      expect(validateUrl("")).toBe(false);
    });
  });
});
```

## Integration Testing

### API Route Tests

```typescript
// app/api/links.test.ts
import { POST, GET } from "./route";
import { NextRequest } from "next/server";

jest.mock("@clerk/nextjs/server", () => ({
  auth: jest.fn(() => ({
    userId: "test-user-123",
  })),
}));

jest.mock("@/db", () => ({
  db: {
    insert: jest.fn(),
    query: {
      links: {
        findMany: jest.fn(),
      },
    },
  },
}));

describe("/api/links", () => {
  describe("POST", () => {
    it("creates a new link", async () => {
      const request = new NextRequest("http://localhost:3000/api/links", {
        method: "POST",
        body: JSON.stringify({ originalUrl: "https://example.com" }),
      });

      const response = await POST(request);
      expect(response.status).toBe(201);

      const data = await response.json();
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("shortCode");
    });

    it("returns 400 for invalid URL", async () => {
      const request = new NextRequest("http://localhost:3000/api/links", {
        method: "POST",
        body: JSON.stringify({ originalUrl: "not-a-url" }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it("returns 401 if not authenticated", async () => {
      (auth as jest.Mock).mockResolvedValueOnce({ userId: null });

      const request = new NextRequest("http://localhost:3000/api/links", {
        method: "POST",
        body: JSON.stringify({ originalUrl: "https://example.com" }),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
    });
  });

  describe("GET", () => {
    it("returns user links", async () => {
      const mockLinks = [
        { id: "1", shortCode: "abc123", originalUrl: "https://example.com" },
      ];

      (db.query.links.findMany as jest.Mock).mockResolvedValueOnce(mockLinks);

      const request = new NextRequest("http://localhost:3000/api/links");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toEqual(mockLinks);
    });
  });
});
```

## E2E Testing

### Playwright Tests

Install Playwright:

```bash
npm install --save-dev @playwright/test
```

Example test:

```typescript
// e2e/links.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Link Creation Flow", () => {
  test("should create a new link", async ({ page }) => {
    await page.goto("/dashboard");

    // Fill form
    await page.fill('input[name="originalUrl"]', "https://example.com");
    await page.fill('input[name="title"]', "My Link");

    // Submit
    await page.click('button:has-text("Create Link")');

    // Verify
    await expect(page).toHaveURL("/dashboard/links");
    await expect(page.locator("text=My Link")).toBeVisible();
  });

  test("should show error for invalid URL", async ({ page }) => {
    await page.goto("/dashboard");

    await page.fill('input[name="originalUrl"]', "not-a-url");
    await page.click('button:has-text("Create Link")');

    await expect(page.locator("text=Invalid URL")).toBeVisible();
  });
});
```

## Snapshot Testing

```typescript
// components/LinkCard.test.tsx
import { render } from '@testing-library/react';
import { LinkCard } from './LinkCard';

describe('LinkCard', () => {
  it('matches snapshot', () => {
    const link = {
      id: '123',
      originalUrl: 'https://example.com',
      shortCode: 'abc123',
      clicks: 42,
    };

    const { container } = render(<LinkCard link={link} />);
    expect(container).toMatchSnapshot();
  });
});
```

## Test Coverage

### Coverage Goals

- **Statements**: 80%
- **Branches**: 75%
- **Functions**: 80%
- **Lines**: 80%

Configuration in `package.json`:

```json
{
  "jest": {
    "collectCoverageFrom": [
      "app/**/*.{js,jsx,ts,tsx}",
      "components/**/*.{js,jsx,ts,tsx}",
      "lib/**/*.{js,jsx,ts,tsx}",
      "!**/*.d.ts",
      "!**/node_modules/**",
      "!**/.next/**"
    ],
    "coverageThreshold": {
      "global": {
        "statements": 80,
        "branches": 75,
        "functions": 80,
        "lines": 80
      }
    }
  }
}
```

Run coverage:

```bash
npm test -- --coverage
```

## Mocking Strategies

### Mock Modules

```typescript
jest.mock("@/lib/api", () => ({
  fetchLink: jest.fn(),
  createLink: jest.fn(),
}));
```

### Mock Fetch

```typescript
global.fetch = jest.fn((url) => {
  if (url === "/api/links") {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve([{ id: "1", shortCode: "abc" }]),
    });
  }
  return Promise.reject(new Error("Not found"));
}) as jest.Mock;
```

## Best Practices

### Test Structure

```typescript
describe("Feature", () => {
  beforeEach(() => {
    // Setup
  });

  afterEach(() => {
    // Cleanup
  });

  describe("Specific behavior", () => {
    it("should do something specific", () => {
      // Arrange
      const input = {
        /* ... */
      };

      // Act
      const result = functionUnderTest(input);

      // Assert
      expect(result).toBe(expectedValue);
    });
  });
});
```

### What to Test

- ✅ User interactions
- ✅ Edge cases and error states
- ✅ Data transformations
- ✅ API integration
- ❌ Implementation details
- ❌ Third-party library behavior

### Test Naming

```typescript
// ✅ Clear, descriptive names
it("should return user links filtered by search query", () => {});

// ❌ Vague names
it("works correctly", () => {});
```
