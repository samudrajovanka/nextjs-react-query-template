# Next.js React Query Template

Feature-driven Next.js 16 template with React Query, Biome, and Lefthook.

## Technologies

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TanStack React Query v5](https://tanstack.com/query/v5)
- [TanStack React Form](https://tanstack.com/form)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (Base UI)
- [TypeScript](https://www.typescriptlang.org/) 7
- [Biome](https://biomejs.dev/) (lint + format)
- [Lefthook](https://lefthook.dev/) (git hooks)

## Getting Started

```bash
# Create from template
npx create-next-app -e https://github.com/samudrajovanka/nextjs-react-query-template

# Install dependencies
bun install

# Install git hooks
bun prepare:install

# Set environment variables
cp .env.example .env.local

# Start dev server
bun dev
```

## Scripts

| Command | Description |
|---|---|
| `bun dev` | Start development server |
| `bun run build` | Build for production |
| `bun start` | Start production server |
| `bun run test` | Run unit tests |
| `bun typecheck` | Check types |
| `bun biome:check` | Lint + format + organize imports |
| `bun biome:lint` | Lint only |
| `bun biome:format` | Format only |
| `bun prepare:install` | Install git hooks |

## Project Structure

```
src/
├── app/                          # Next.js App Router (routes only)
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home route (SSR + hydration)
│   └── client/page.tsx            # Client-side example
├── features/                     # Feature modules (domain-driven)
│   ├── home/
│   │   ├── page/                  # Route page templates
│   │   │   └── HomePage.tsx
│   │   ├── components/            # Feature-specific components
│   │   │   └── dataUser/          # Organism: user data display
│   │   └── index.ts               # Barrel export
│   └── user/
│       ├── api/                   # Data fetching layer
│       ├── query/                 # React Query hooks
│       └── index.ts               # Barrel export
└── shared/                       # Cross-cutting code
    ├── assets/                    # Fonts, global styles
    │   └── styles/
    │       ├── components/        # Component layer CSS (text, layout, field…)
    │       ├── utility/           # Utility layer CSS (sidebar, helpers…)
    │       └── globals.css        # Entry point
    ├── components/
    │   ├── atoms/                 # Smallest UI building blocks
    │   ├── molecules/             # Composed components
    │   │   └── query/             # QueryHandling wrapper
    │   └── organisms/             # Complex UI sections
    ├── config/                    # App configuration
    ├── constants/                 # Application-wide constants (e.g., regex, enums, options)
    ├── utils/
    │   ├── cn.ts                  # Class name merging
    │   ├── metadata/              # SEO metadata generator
    │   ├── hooks/                 # useDebouncedValue, useMediaQuery
    │   └── helpers/
    │       ├── apiClient/         # HTTP client with auth strategies
    │       ├── apiError.ts        # Error and validation messages
    │       ├── field.ts           # React Form utilities
    │       ├── queryClient.ts     # React Query configuration
    │       └── userStorage.ts     # Prefixed localStorage
    ├── providers/                 # App-level providers
    └── types/                     # Shared TypeScript types
```

## Architecture

### ApiClient

Class-based HTTP client with pluggable auth strategies:

```typescript
import ApiClient from '@/shared/utils/helpers/apiClient';
import ApiAuthProvider, {
  BearerAuthStrategy,
  BasicAuthStrategy,
  ApiKeyAuthStrategy
} from '@/shared/utils/helpers/apiClient/ApiAuthProvider';

const authProvider = new ApiAuthProvider({
  bearer: new BearerAuthStrategy(() => getAccessToken())
});

const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  authProvider,
  defaultAuthType: 'bearer'
});

// Per-request auth override
await api.get('/users', { authType: 'none' });
await api.post('/users', { name: 'Jovan' }, { authType: 'bearer' });
```

Default instance exported as `apiClient`. `mainApiClient` uses `NEXT_PUBLIC_API_URL` and a bearer token from `registerSessionTokenGetter`. Feature-specific instances in `features/<name>/api/`.

### Feature-Driven

Each feature owns its domain logic — API calls, query hooks, types, and components are colocated:

```
features/<name>/
├── page/          Route page templates
├── components/    Feature-specific components
├── api/           Data fetching (fetch, axios, etc.)
├── query/         React Query hooks
└── index.ts       Public API (barrel export)
```

### Data Flow

```
Page (SSR) → queryClient.query → HydrationBoundary → Component → useQuery → API
```

Server components prefetch data via `queryClient.query(options).catch(noop)`. The `HydrationBoundary` serializes cache to client. Client components call `useQuery` and receive cached data — no duplicate requests.

### Atomic Design (shared/components/ only)

- **atoms/** — Buttons, Inputs, Typography, Badges
- **molecules/** — Composed atoms (SearchBar, QueryHandling)
- **organisms/** — Complex sections (Headers, DataTables)

Feature components stay flat — no atomic nesting needed.

### Custom CSS Layers

Split custom styles into subdirectories under `styles/` and import each file into `globals.css`.

> **Docs:** [tailwindcss.com/docs/adding-custom-styles](https://tailwindcss.com/docs/adding-custom-styles)

```css
/* globals.css */
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter-variable), sans-serif;
}

/* components — @layer components, always included */
@import "./components/text.css" layer(components);

/* utilities — uses @utility inside, no layer() needed */
@import "./utility/sidebar.css";
```

| | `@layer components` | `@utility` |
|---|---|---|
| Tree-shaken | ❌ always included | ✅ removed if unused |
| Variants (`hover:`, `md:`) | ❌ manual | ✅ automatic |
| Best for | Semantic component blocks | Single-purpose functional classes |

### shadcn/ui

Configured, with no component installed yet. Generated components land in `shared/components/atoms/`; compositions belong in `molecules/` or `organisms/`.

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/shared/assets/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "rtl": false,
  "aliases": {
    "components": "@/shared/components",
    "utils": "@/shared/utils/cn",
    "ui": "@/shared/components/atoms",
    "lib": "@/shared/utils",
    "hooks": "@/shared/utils/hooks"
  },
  "menuColor": "default",
  "menuAccent": "subtle",
  "registries": {}
}
```

```bash
# First component only
bun add @base-ui/react class-variance-authority lucide-react

bunx --bun shadcn@latest add dialog
```

Then replace `from "cn"` with `from '@/shared/utils/cn'` and run `bun biome:check`.

### QueryHandling Component

Declarative wrapper for `useQuery` results. Handles loading, error, empty, and success states in a single component:

```tsx
import { useUsers } from '@/features/user';
import { QueryHandling } from '@/shared/components/molecules/query';

const UsersPage = () => {
  const usersQuery = useUsers();

  return (
    <QueryHandling
      queryResult={usersQuery}
      renderLoading={<p>Loading users...</p>}
      renderEmpty={<p>No users found.</p>}
      render={({ data: users }) => (
        <ul>
          {users.map((user) => (
            <li key={user.email}>{user.name}</li>
          ))}
        </ul>
      )}
    />
  );
};
```

**Props:** `queryResult` (required), `render` (required), `renderLoading`, `renderError`, `renderEmpty`, `renderNotFound`, `renderForbidden`, `renderIdle`, `bypassForbidden`, `keepDataOnError`, `checkEmpty`.

**When NOT to use:** Combining 2+ queries into a single loading screen. QueryHandling wraps **one** query. For multiple queries, handle states manually:

```tsx
// DON'T nest QueryHandling — renders loading two separate times
<QueryHandling queryResult={usersQuery} render={...}>
  <QueryHandling queryResult={postsQuery} render={...} />
</QueryHandling>

// DO: manual composition
if (usersQuery.isLoading || postsQuery.isLoading) return <Loading />;
return (
  <>
    {usersQuery.data && <UserList users={usersQuery.data.data} />}
    {postsQuery.data && <PostList posts={postsQuery.data.data} />}
  </>
);
```

## Git Hooks

Lefthook runs `biome check` on staged files before commit:

```yaml
# lefthook.yml
pre-commit:
  parallel: true
  jobs:
    - name: "biome check"
      glob: "src/*.{js,ts,jsx,tsx,json,css}"
      run: bun biome:check --no-errors-on-unmatched --colors=off {staged_files}
      stage_fixed: true
      skip:
        - merge
        - rebase
```

Skipped during merge/rebase. Local overrides via `lefthook-local.yml` (gitignored).
