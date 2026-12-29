# AGENTS.md

## Package Manager

Use **bun** for all package operations.

```bash
bun add <package>
bun add -D <dev-package>
bun remove <package>
```

## Linting & Formatting

Run Biome before committing. Lefthook does this automatically.

```bash
bun biome:check    # Lint + format + organize imports (full check)
bun biome:lint     # Lint only
bun biome:format   # Format only
```

Never bypass the pre-commit hook (`--no-verify`). If Biome flags something, fix it.

## Tests

Run unit tests with `bun test` (the Bun test runner, `bun:test`).

- Put tests in a `__tests__` folder next to the code they cover, named after the file: `shared/utils/helpers/__tests__/apiError.test.ts` tests `shared/utils/helpers/apiError.ts`.
- Unit-test pure logic: helpers, reducers, validation rules, formatting, URL building, and form mapping.
- Do not render components or call a real API in unit tests. Stub `fetch` with `spyOn`. Pass `now` or use `setSystemTime` instead of depending on the real clock.
- `test/setup.ts` is preloaded by `bunfig.toml` and stubs modules that only work inside Next.js, such as `next/font/google`. Add a stub there when a new import breaks tests outside Next.js.

## TypeScript

- Strict mode enabled (`tsconfig.json`).
- Never use `as any`, `@ts-ignore`, or `@ts-expect-error`.
- Type imports use `import type` for type-only imports.

## Comments

Do not write comments in code. Clear names and small functions explain the code; put reasons in docs or the commit message instead. The only exception is tooling directives such as `biome-ignore`, with its reason.

## Clean Code and SOLID

### Clean code

- Name things by what they mean to the product, not how they work. Avoid names like `handle2`, `utils2`, or `temp`.
- Keep functions and components small, with one job each. Split a file that grows past about 200 lines, or a component that owns layout, copy, state, and side effects together.
- Do not repeat a rule, URL, or flow. Reuse the existing helper, or add one where the second copy would appear.
- Never hard-code values that config already holds. Site and API URLs come from `shared/config/app.ts`.
- Return early instead of nesting `if` blocks. Prefer pure functions for logic so they are easy to test.
- Keep side effects at the edges. Toasts, navigation, and storage belong in hooks or components; pure helpers return values.
- Leave no dead code, unused exports, `console.log`, or TODOs.
- Do not use non-null assertions or casts that hide a real type mismatch. Narrow with type guards instead.

### SOLID in React and TypeScript

- **Single responsibility.** One reason to change per module. Add a new flow as its own hook.
- **Open/closed.** Extend through registries and `cva` variants, not new `switch (type)` branches across files.
- **Liskov substitution.** Every entry in a registry or variant set honors the same contract. Example: every auth strategy returns `Headers`.
- **Interface segregation.** Components receive only the props they use.
- **Dependency inversion.** Shared code never knows about a feature. Example: a feature passes its token to `shared/` through `registerSessionTokenGetter`. A feature uses only the barrel of another feature.

### State

Server state lives in React Query. Short-lived UI state stays in `useState` in the component that owns it.

## Before You Finish

```bash
bun biome:check
bun typecheck
bun run test
bun run build
```

Use `bun run build`, not `bun build`: the latter runs Bun's own bundler. Update this file when you add a convention.

## Project Structure

```
src/
├── app/                    # Next.js App Router (routes only, no business logic)
├── features/<name>/        # Feature modules (self-contained domains)
│   ├── page/               # Route page templates
│   ├── components/         # Feature-specific components
│   ├── api/                # Data fetching (uses ApiClient)
│   ├── query/              # React Query hooks + keys
│   ├── index.ts            # Barrel export (public API)
│   └── server.ts           # Optional server-only exports
└── shared/                 # Cross-cutting code
    ├── assets/             # Fonts, global CSS
    ├── components/         # Atomic design: atoms → molecules → organisms
    ├── config/             # App configuration constants
    ├── constants/          # Application-wide constants (e.g., regex, enums, options)
    ├── utils/              # cn, metadata
    │   ├── helpers/        # apiClient, apiError, field, queryClient, userStorage
    │   └── hooks/          # useDebouncedValue, useMediaQuery
    ├── providers/          # App-level providers (QueryClient, Theme, etc.)
    └── types/              # Shared TypeScript types
```

### Feature Conventions

- Each feature is a self-contained module under `features/<name>/`.
- Feature barrel (`index.ts`) exports only the public API — no internal leaks.
- Put server-only exports (code that uses `next/cache`, `node:*`, or secrets) in `server.ts`, never in `index.ts`. Import it only from server code, so client bundles do not pull it in.
- Route pages live in `features/<name>/page/` and are imported by `app/` routes.
- Feature components stay **flat** (no atomic nesting). Atomic design is for `shared/components/` only.
- Feature API layer creates its own `ApiClient` instance or uses the shared default:

```typescript
// features/<name>/api/index.ts
import ApiClient from '@/shared/utils/helpers/apiClient';

const api = new ApiClient({ baseUrl: '/api' });

export const getItems = async () => {
  return await api.get<Item[]>('/items');
};
```

### Atomic Design (shared/components/ only)

```
shared/components/
├── atoms/         Button, Input, Typography, Badge — never compose others
├── molecules/     QueryHandling, SearchBar, FormGroup — compose atoms
└── organisms/     Header, DataTable, Footer — compose molecules
```

## Tailwind CSS

This template uses **Tailwind CSS v4** with CSS-first configuration. There is no `tailwind.config.ts` — all theme tokens live in `globals.css`.

**PostCSS (`postcss.config.mjs`):**

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
};
```

**CSS entry (`src/shared/assets/styles/globals.css`):**

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter-variable), sans-serif;
  /* add custom tokens here */
}
```

Add custom design tokens (colors, breakpoints, fonts) inside `@theme`. Semantic colors (`--primary`, `--muted`, …) are defined in `:root` and `.dark`, then exposed through `@theme inline`. No `tailwind.config.ts` needed. Automatic content detection — no `content` array to maintain.

### Custom CSS — Folder Structure

Organize custom styles into subdirectories under `styles/` and import them into `globals.css`. This keeps each concern isolated and avoids a bloated `globals.css`.

> **Docs:** [tailwindcss.com/docs/adding-custom-styles](https://tailwindcss.com/docs/adding-custom-styles)

**`globals.css` is the single entry point** — import all files directly here. Do NOT create barrel/index CSS files per folder; that adds an extra layer of indirection without benefit.

```
shared/assets/styles/
├── components/        # Semantic component classes (@layer components)
│   ├── text.css
│   ├── layout.css
│   └── field.css
├── utility/           # Custom utilities (@utility)
│   └── sidebar.css
└── globals.css        # Entry point — imports everything
```

```css
/* globals.css */
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-inter-variable), sans-serif;
}

/* components — @layer components, always included */
@import "./components/text.css" layer(components);
@import "./components/layout.css" layer(components);
@import "./components/field.css" layer(components);

/* utilities — uses @utility inside, no layer() needed */
@import "./utility/sidebar.css";
```

**`@layer components`** — for reusable semantic classes (`.btn`, `.card`). Always included in output, can be overridden by Tailwind utilities:

```css
/* components/field.css */
@layer components {
  .field-wrapper {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
}
```

**`@utility`** — for custom utility classes. Tree-shaken (removed if unused) and automatically support variants like `hover:`, `md:`, `dark:`:

```css
/* utility/sidebar.css */
@utility sidebar-collapsed {
  width: 4rem;
  overflow: hidden;
}
```

| | `@layer components` | `@utility` |
|---|---|---|
| Tree-shaken | ❌ always included | ✅ removed if unused |
| Variants (`hover:`, `md:`) | ❌ manual | ✅ automatic |
| Best for | Semantic component blocks | Single-purpose functional classes |

**When to add a new file:** Create a new file per concern (e.g. `components/badge.css`) and add its `@import` line to `globals.css`. Never import sub-files from within another sub-file.

## shadcn/ui

shadcn/ui is configured, but no component is installed yet. Add components when a project needs them. The setup uses the `base-nova` style (Base UI primitives), neutral tokens, and Lucide icons. Generated components go into `shared/components/atoms/`. Do not run `init` again.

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

### Adding a component

Before the first component, install the base dependencies. The generator does not add them:

```bash
bun add @base-ui/react class-variance-authority lucide-react
```

```bash
bunx --bun shadcn@latest add <component>
```

After each `add`:

1. Replace `from "cn"` with `from '@/shared/utils/cn'`. The generator does not apply the alias to this import.
2. Run `bun biome:check`.
3. Fix the remaining lint errors by hand. The generated `field.tsx` and `label.tsx` have some.
4. `sonner.tsx` uses `next-themes`. Mount a `ThemeProvider`, or set a fixed `theme` and remove that dependency. Then mount `Toaster` in `shared/providers`.

Dark tokens exist under `.dark`, but there is no theme switcher.

### Placement rules

| Component type | Where it goes | Example |
|---|---|---|
| shadcn primitive (Button, Input, Badge…) | `shared/components/atoms/` | `atoms/button.tsx` |
| Composed from shadcn atoms | `shared/components/molecules/` | `molecules/combobox/` |
| Complex sections using molecules | `shared/components/organisms/` | `organisms/dataTable/` |
| Feature-specific UI (uses shadcn internally) | `features/<name>/components/` | stays flat, no atomic nesting |

## ApiClient

Class-based HTTP client with pluggable auth. See `shared/utils/helpers/apiClient/`.

```typescript
import ApiClient from '@/shared/utils/helpers/apiClient';
import ApiAuthProvider, {
  BearerAuthStrategy
} from '@/shared/utils/helpers/apiClient/ApiAuthProvider';

const authProvider = new ApiAuthProvider({
  bearer: new BearerAuthStrategy(() => getAccessToken())
});

const api = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  authProvider,
  defaultAuthType: 'bearer'
});

await api.get<User[]>('/users', { params: { page: 1 } });
await api.post<User>('/users', { name: 'Jovan' });
await api.put<User>('/users/1', { name: 'Updated' });
await api.patch<User>('/users/1', { name: 'Partial' });
await api.delete('/users/1');
```

- `get/post/put/patch/delete` accept `Omit<RequestOptions, 'method' | 'body'>` for `params`, `authType`, `headers`.
- Auth strategies: `bearer`, `basic`, `apiKey`. Per-request override via `authType` option.
- Relative base URLs such as `/api` resolve against the page origin in the browser and `app.siteUrl` on the server.
- `FormData`, `URLSearchParams`, `Blob`, and `ArrayBuffer` bodies are sent as they are. Other bodies become JSON.
- Default instance: `apiClient`. Feature-specific instances in `features/<name>/api/`.
- Main API instance: `mainApiClient`, with base URL `NEXT_PUBLIC_API_URL` and a bearer token from `registerSessionTokenGetter`. Public endpoints pass `authType: 'none'`.
- Register the token getter in the browser only. On the server, the module variable is shared by all requests and would leak one user's token to another.
- Show API errors with `getErrorMessage` and `getValidationMessages` from `shared/utils/helpers/apiError.ts`. `validations` may be a list of `{ path, message }` or an object keyed by path.

## QueryHandling Component

Declarative wrapper for `useQuery` results (`shared/components/molecules/query/`). Renders loading, error, empty, not-found, forbidden, and success states:

```tsx
import { QueryHandling } from '@/shared/components/molecules/query';

<QueryHandling
  queryResult={usersQuery}
  renderLoading={<Spinner />}
  renderError={<ErrorAlert />}
  renderEmpty={<EmptyState />}
  renderNotFound={<NotFound />}
  render={({ data: users }) => <UserList users={users} />}
/>
```

**Props:**
| Prop | Type | Default |
|---|---|---|
| `queryResult` | `useQuery` or `useInfiniteQuery` result (`QueryState<T>`) | required |
| `render` | `(data: T) => ReactNode` | required |
| `renderLoading` | `ReactNode` | `<p>Loading...</p>` |
| `renderError` | `ReactNode` or `(error, retry) => ReactNode` | `<p>error message</p>` |
| `renderEmpty` | `ReactNode` | — |
| `renderNotFound` | `ReactNode` | `<p>Data not found</p>` |
| `renderForbidden` | `ReactNode` | `<p>Access forbidden</p>` |
| `renderIdle` | `ReactNode`, shown while a disabled query waits | `null` |
| `bypassForbidden` | `boolean`, treat 403 as a normal error | `true` |
| `keepDataOnError` | `boolean`, keep loaded data when a refetch fails | `true` |
| `checkEmpty` | `(data: T) => boolean` | — |

**When to use:** Single query with standard UI states. Quick to wire up, consistent error handling.

**When NOT to use:** Multiple queries in one view. QueryHandling wraps **one** query. Nesting creates separate loading states per query. For 2+ queries, handle manually:

```tsx
// ❌ Separate loading states for each query
<QueryHandling queryResult={usersQuery} render={...}>
  <QueryHandling queryResult={postsQuery} render={...} />
</QueryHandling>

// ✅ Single loading state for all queries
const Page = () => {
  const usersQuery = useUsers();
  const postsQuery = usePosts();

  if (usersQuery.isLoading || postsQuery.isLoading) return <Loading />;
  if (usersQuery.isError || postsQuery.isError) return <ErrorAlert />;

  return (
    <>
      <UserList users={usersQuery.data!.data} />
      <PostList posts={postsQuery.data!.data} />
    </>
  );
};
```

## Data Flow

```
Server Component → queryClient.query → HydrationBoundary → Client Component → useQuery
```

- Define each query once with `queryOptions` in `features/<name>/query/`. The hook and the prefetch share it.
- Server components prefetch via `getQueryClient().query(usersQueryOptions()).catch(noop)`, with `noop` from `@tanstack/react-query`. A failed prefetch then falls back to a client fetch. Do not use `prefetchQuery`, `fetchQuery`, or `ensureQueryData`: they are deprecated.
- `HydrationBoundary` serializes cache from server to client.
- Client components call `useQuery()` — receives cached data, no duplicate requests.
- API layer (`features/<name>/api/`) uses `ApiClient` — never import `@tanstack/react-query` here.

## Imports

- Path alias: `@/` maps to `./src/`.
- Prefer `@/` imports over deep relative imports (`../../`).
- Barrel imports from `index.ts` when available.
- CSS imports go at the top of the import list.

### Import Order (Biome enforces this)

```
1. CSS/side-effect imports ('@/shared/assets/styles/globals.css')
2. External packages ('react', '@tanstack/react-query')
3. Internal aliased ('@/features/...', '@/shared/...')
4. Relative imports ('./types', '../components/...')
```

## Naming

| Thing | Convention | Example |
|---|---|---|
| Files | PascalCase for components, camelCase for utilities | `HomePage.tsx`, `queryClient.ts` |
| Directories | camelCase | `dataUser/`, `queryClient/` |
| Components | PascalCase, default export | `export default HomePage` |
| Hooks | `use` prefix | `useUsers`, `useAuth` |
| Query keys | `get<Name>Key` | `getUsersKey` |
| Query options | `<name>QueryOptions` | `usersQueryOptions` |
| API functions | `get<Name>`, `create<Name>`, etc. | `getUsers`, `createUser` |

## Git Workflow

- Lefthook runs `biome check --write` on staged files at `pre-commit`.
- Auto-staged fixes — no manual formatting needed.
- Hook skips during merge/rebase.
- Local overrides via `lefthook-local.yml` (gitignored).

## Adding a New Feature

```bash
# 1. Create feature directory
mkdir -p src/features/<name>/{page,components,api,query}

# 2. Create barrel export
# src/features/<name>/index.ts

# 3. Create feature ApiClient instance
# src/features/<name>/api/index.ts
# src/features/<name>/api/types.ts

# 4. Add query hooks
# src/features/<name>/query/index.ts

# 5. Add page component
# src/features/<name>/page/<Name>Page.tsx

# 6. Add route in app/
# src/app/<name>/page.tsx → imports from @/features/<name>

# 7. Run checks
bun biome:check
bun typecheck
bun run test
bun run build
```
