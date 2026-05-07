# Orchestrator - Integration & Workflow Guide

This document guides you through **which instruction docs to read** based on your task, and shows **how the different coding standards integrate** across the project.

## Quick Navigation by Task

### Adding a New Feature (Full Stack)

**Example**: Add ability to export links as CSV

**Follow this sequence:**

1. **[NEXTJS.md](./NEXTJS.md)** - Plan route structure
   - Will this be a page or API endpoint?
   - Do I need an API route or Server Component?

2. **[DATABASE.md](./DATABASE.md)** - Plan data access
   - What data do I need to query?
   - Should I add a new table or use existing schema?

3. **[AUTHENTICATION.md](./AUTHENTICATION.md)** - Ensure auth
   - Is this protected? Who can access it?
   - Add Clerk checks to Server Component or API route

4. **[API_DESIGN.md](./API_DESIGN.md)** - Design endpoint (if API)
   - What's the REST pattern?Test
   - What status codes should I return?

5. **[REACT.md](./REACT.md)** - Build UI components
   - Need interactive components?
   - What state management is required?

6. **[STYLING.md](./STYLING.md)** - Style the UI
   - Use Tailwind utilities
   - Follow shadcn patterns

7. **[TYPESCRIPT.md](./TYPESCRIPT.md)** - Ensure type safety
   - Are all functions typed?
   - Pass strict mode check?

8. **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** - Handle errors
   - What can go wrong?
   - Add proper error classes and responses

9. **[TESTING.md](./TESTING.md)** - Write tests
   - Unit tests for utilities?
   - Integration tests for API?
   - E2E tests for user flow?

10. **[PERFORMANCE.md](./PERFORMANCE.md)** - Optimize
    - Any database query optimizations?
    - Bundle size impact?
    - Caching opportunities?

### Fixing a Bug

**Follow this simplified sequence:**

1. **Identify the domain** (check which docs apply)
   - Database bug? → [DATABASE.md](./DATABASE.md)
   - Component rendering? → [REACT.md](./REACT.md)
   - API issue? → [API_DESIGN.md](./API_DESIGN.md)
   - Auth problem? → [AUTHENTICATION.md](./AUTHENTICATION.md)

2. **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** - Understand the error
   - Is it a known error type?
   - Should I throw a typed error?

3. **[TESTING.md](./TESTING.md)** - Add a test
   - Write a test that reproduces the bug
   - Verify the fix works

### Refactoring Code

**Follow this sequence:**

1. **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - Check organization
   - Is the file in the right location?
   - Should components be split?

2. **[TYPESCRIPT.md](./TYPESCRIPT.md)** - Improve types
   - Can I infer types better?
   - Are any `any` types present?

3. **[REACT.md](./REACT.md)** - Improve component patterns
   - Should this use memo/useCallback?
   - Can I extract smaller components?

4. **[PERFORMANCE.md](./PERFORMANCE.md)** - Optimize
   - Are there performance wins?
   - Can I reduce bundle size?

### Reviewing Code

**Check against these in order:**

1. **[TYPESCRIPT.md](./TYPESCRIPT.md)** - Type safety
2. **[REACT.md](./REACT.md)** - Component patterns (if React code)
3. **[DATABASE.md](./DATABASE.md)** - Query patterns (if database code)
4. **[ERROR_HANDLING.md](./ERROR_HANDLING.md)** - Error handling
5. **[TESTING.md](./TESTING.md)** - Test coverage
6. **[PERFORMANCE.md](./PERFORMANCE.md)** - Performance issues

---

## Integration Map

### How Docs Connect to Each Other

```
[NEXTJS.md]
    ↓ Determines routing architecture
    ├→ [REACT.md] (for page components)
    ├→ [API_DESIGN.md] (for API routes)
    └→ [AUTHENTICATION.md] (for protected routes)

[REACT.md]
    ↓ Builds user interface
    ├→ [STYLING.md] (for component styling)
    ├→ [TYPESCRIPT.md] (for prop types)
    └→ [ERROR_HANDLING.md] (for client-side errors)

[API_DESIGN.md]
    ↓ Defines endpoint contracts
    ├→ [DATABASE.md] (for data access)
    ├→ [AUTHENTICATION.md] (for auth checks)
    └→ [ERROR_HANDLING.md] (for response status codes)

[DATABASE.md]
    ↓ Manages data layer
    ├→ [TYPESCRIPT.md] (for schema types)
    ├→ [ERROR_HANDLING.md] (for DB errors)
    └→ [PERFORMANCE.md] (for query optimization)

[AUTHENTICATION.md]
    ↓ Secures routes and data
    ├→ [NEXTJS.md] (for middleware setup)
    ├→ [API_DESIGN.md] (for auth checks)
    └→ [DATABASE.md] (for user sync)

[ERROR_HANDLING.md]
    ↓ Standardizes error handling
    ├→ [API_DESIGN.md] (for HTTP status codes)
    ├→ [REACT.md] (for try-catch patterns)
    └→ [TESTING.md] (for error test cases)

[TESTING.md]
    ↓ Tests all layers
    ├→ [REACT.md] (for component tests)
    ├→ [API_DESIGN.md] (for API tests)
    ├→ [DATABASE.md] (for mock strategies)
    └→ [ERROR_HANDLING.md] (for error cases)

[PERFORMANCE.md]
    ↓ Optimizes everything
    ├→ [NEXTJS.md] (for caching)
    ├→ [REACT.md] (for memoization)
    ├→ [DATABASE.md] (for query optimization)
    └→ [STYLING.md] (for bundle size)

[PROJECT_STRUCTURE.md]
    ↓ Organizes files
    ├→ All other docs (files must follow structure)

[STYLING.md]
    ↓ Applies visual design
    ├→ [REACT.md] (used in components)
    └→ [PERFORMANCE.md] (for bundle optimization)

[TYPESCRIPT.md]
    ↓ Enforces type safety
    ├→ All other docs (must be typed)
```

---

## Feature-to-Docs Mapping

### Links Feature

| Component               | Primary Doc       | Secondary Docs                             |
| ----------------------- | ----------------- | ------------------------------------------ |
| LinkForm component      | REACT.md          | STYLING.md, ERROR_HANDLING.md              |
| Link validation         | ERROR_HANDLING.md | TYPESCRIPT.md                              |
| `GET /api/links`        | API_DESIGN.md     | DATABASE.md, AUTHENTICATION.md             |
| `POST /api/links`       | API_DESIGN.md     | DATABASE.md, AUTHENTICATION.md, TESTING.md |
| `DELETE /api/links/:id` | API_DESIGN.md     | AUTHENTICATION.md, ERROR_HANDLING.md       |
| Link database queries   | DATABASE.md       | TYPESCRIPT.md, PERFORMANCE.md              |
| Protected routes        | AUTHENTICATION.md | NEXTJS.md, API_DESIGN.md                   |

### Analytics Feature

| Component           | Primary Doc       | Secondary Docs              |
| ------------------- | ----------------- | --------------------------- |
| Analytics dashboard | REACT.md          | STYLING.md                  |
| Click tracking API  | API_DESIGN.md     | DATABASE.md, PERFORMANCE.md |
| Chart components    | REACT.md          | STYLING.md, PERFORMANCE.md  |
| Stats queries       | DATABASE.md       | TYPESCRIPT.md               |
| Access control      | AUTHENTICATION.md | API_DESIGN.md               |

---

## Workflow Examples

### Scenario: Add Link Sharing Feature

**Step 1: Planning** → [NEXTJS.md](./NEXTJS.md) + [API_DESIGN.md](./API_DESIGN.md)

- Create `GET /api/links/:id/share` endpoint
- Create `POST /api/links/:id/generate-share-token` endpoint

**Step 2: Database** → [DATABASE.md](./DATABASE.md)

- Add `shareTokens` table
- Add relationship to `links` table

**Step 3: Authentication** → [AUTHENTICATION.md](./AUTHENTICATION.md)

- Protect generate-share-token endpoint
- Allow public access to share endpoint (with token validation)

**Step 4: API Logic** → [API_DESIGN.md](./API_DESIGN.md) + [DATABASE.md](./DATABASE.md)

- Implement token validation
- Handle share link generation

**Step 5: Error Handling** → [ERROR_HANDLING.md](./ERROR_HANDLING.md)

- Add `InvalidTokenError` class
- Return 401 for expired tokens

**Step 6: Testing** → [TESTING.md](./TESTING.md)

- Test token generation
- Test share endpoint with valid/invalid tokens

**Step 7: Optimization** → [PERFORMANCE.md](./PERFORMANCE.md)

- Cache share token validation
- Index tokens in database

### Scenario: Fix Auth Bug

**Step 1: Identify** → Which docs apply?

- Is it Clerk integration? → [AUTHENTICATION.md](./AUTHENTICATION.md)
- Is it route protection? → [NEXTJS.md](./NEXTJS.md) + [AUTHENTICATION.md](./AUTHENTICATION.md)
- Is it API security? → [API_DESIGN.md](./API_DESIGN.md) + [AUTHENTICATION.md](./AUTHENTICATION.md)

**Step 2: Debug** → [ERROR_HANDLING.md](./ERROR_HANDLING.md)

- Look at error type (401, 403, etc.)
- Check error message for clues

**Step 3: Fix** → Relevant docs

- Update middleware if route protection issue
- Update API route if permission issue
- Update component if auth state issue

**Step 4: Test** → [TESTING.md](./TESTING.md)

- Mock auth scenarios
- Test authenticated and unauthenticated cases
- Test authorization (user owns resource)

### Scenario: Performance Issue - Slow API Endpoint

**Step 1: Identify bottleneck** → Which layer?

- Database? → [DATABASE.md](./DATABASE.md)
- React rendering? → [REACT.md](./REACT.md)
- Network? → [PERFORMANCE.md](./PERFORMANCE.md)

**Step 2: Database optimization** → [DATABASE.md](./DATABASE.md) + [PERFORMANCE.md](./PERFORMANCE.md)

- Check query efficiency
- Add indexes
- Use pagination
- Batch queries

**Step 3: API caching** → [PERFORMANCE.md](./PERFORMANCE.md)

- Implement caching headers
- Cache in-memory on server

**Step 4: Client caching** → [PERFORMANCE.md](./PERFORMANCE.md) + [REACT.md](./REACT.md)

- Cache in React state
- Use SWR/React Query if applicable

**Step 5: Test** → [TESTING.md](./TESTING.md)

- Verify performance improvement
- Test edge cases

---

## Decision Trees

### "Which doc should I read?"

```
START
├─ Is it about routing/pages/middleware?
│  └─→ NEXTJS.md
├─ Is it about React components?
│  └─→ REACT.md
├─ Is it about TypeScript/types?
│  └─→ TYPESCRIPT.md
├─ Is it about database/queries?
│  └─→ DATABASE.md
├─ Is it about authentication/permissions?
│  └─→ AUTHENTICATION.md
├─ Is it about styling/UI?
│  └─→ STYLING.md
├─ Is it about API endpoints?
│  └─→ API_DESIGN.md
├─ Is it about errors/validation?
│  └─→ ERROR_HANDLING.md
├─ Is it about testing?
│  └─→ TESTING.md
├─ Is it about performance/optimization?
│  └─→ PERFORMANCE.md
├─ Is it about file organization?
│  └─→ PROJECT_STRUCTURE.md
└─ Need a quick overview?
   └─→ README.md
```

### "What should I implement?"

```
START: New Feature
├─ UI Component?
│  ├─ NEXTJS.md → page/route structure
│  ├─ REACT.md → component patterns
│  └─ STYLING.md → design
├─ API Endpoint?
│  ├─ API_DESIGN.md → endpoint design
│  ├─ DATABASE.md → data access
│  ├─ AUTHENTICATION.md → auth checks
│  └─ ERROR_HANDLING.md → error responses
├─ Database Changes?
│  ├─ DATABASE.md → schema
│  ├─ TYPESCRIPT.md → types
│  └─ PERFORMANCE.md → optimization
└─ All of above?
   └─ Follow "Full Stack Feature" workflow above
```

---

## Checklist: Before You Commit

Use this checklist to verify your code against all relevant standards:

### Code Quality

- ✅ Read relevant instruction doc(s)
- ✅ Follows [TYPESCRIPT.md](./TYPESCRIPT.md) - strict mode passes
- ✅ Follows [REACT.md](./REACT.md) - if React code
- ✅ Follows [DATABASE.md](./DATABASE.md) - if database code
- ✅ Follows [API_DESIGN.md](./API_DESIGN.md) - if API code

### Architecture

- ✅ Follows [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - correct file location
- ✅ Uses absolute imports (`@/`)
- ✅ One responsibility per file

### Security & Auth

- ✅ Follows [AUTHENTICATION.md](./AUTHENTICATION.md) - auth checks present
- ✅ Validates input ([ERROR_HANDLING.md](./ERROR_HANDLING.md))
- ✅ Returns proper status codes ([API_DESIGN.md](./API_DESIGN.md))

### Reliability

- ✅ Follows [ERROR_HANDLING.md](./ERROR_HANDLING.md) - typed errors
- ✅ Graceful error messages
- ✅ Logging where appropriate

### Testing & Performance

- ✅ Follows [TESTING.md](./TESTING.md) - tests added
- ✅ Follows [PERFORMANCE.md](./PERFORMANCE.md) - no obvious bottlenecks
- ✅ No unused imports/code

### Styling

- ✅ Follows [STYLING.md](./STYLING.md) - if UI code
- ✅ Responsive design
- ✅ Accessible HTML

---

## Reading Priority by Experience Level

### New to Project

1. [README.md](./README.md) - Overview
2. [AGENTS.md](../AGENTS.md) - High-level intro
3. [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Understand organization
4. Task-specific docs as needed

### Intermediate

1. [ORCHESTRATOR.md](./ORCHESTRATOR.md) - This file, to understand connections
2. Task-specific docs
3. Cross-reference related docs via integration map above

### Advanced/Reviewing Code

1. Quick skim of relevant docs
2. Use integration map to find edge cases
3. Refer to decision trees for tricky situations

---

## Tips for Using This Guide

1. **Bookmark the integration map** for quick reference
2. **Use the feature-to-docs mapping** when working on specific features
3. **Follow workflow examples** for complex tasks
4. **Reference decision trees** when unsure which doc to read
5. **Use the checklist** before submitting code

---

**Version**: 1.0
**Last Updated**: April 2026
**Status**: Active & Maintained
