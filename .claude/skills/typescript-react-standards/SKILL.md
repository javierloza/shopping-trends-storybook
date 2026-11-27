---
name: typescript-react-standards
description: Use when writing, modifying, or reviewing TypeScript/React code (components, hooks, services, utilities, types) in this project. Covers strict typing, props, discriminated unions, hooks, folder structure, naming, and the centralized types file src/common/types/types.ts.
---

# TypeScript + React Standards

## Before you start
1. Inspect the project first: `package.json`, `tsconfig.json`, ESLint config. Do not assume.
2. If something required is missing (see [configuration checklist](reference/configuration.md)), **propose the changes as a list and wait for approval**. Do not install dependencies without confirmation.
3. This is Next.js: read the relevant guide in `node_modules/next/dist/docs/` before touching routing, Server Components, or data fetching.

## Type definitions rule (mandatory)
Every type definition (type aliases, interfaces, enums, shared unions, component prop types, API/domain models, test helper types) lives in **one file: `src/common/types/types.ts`**.

- Import from it: `import type { ButtonProps } from '@/common/types/types';`
- Do not declare exported types inline in components, hooks, services, utilities, or tests.
- Need a new type? Add it to `types.ts`, grouped by domain under section comments, and check for an existing one first. Do not duplicate.
- If `src/common/types/types.ts` does not exist, **propose creating it and wait for approval**.

```ts
// src/common/types/types.ts
// ───────── Shared ─────────
export type Status = 'idle' | 'loading' | 'success' | 'error';

// ───────── Button ─────────
export interface ButtonProps {
  label: string;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}
```

Non-exported, file-local helper types (e.g. an inferred `type Props = ...` used only inside one file) are not "type definitions" in this sense, but when in doubt put it in `types.ts`.

## Rules (Do / Don't)

### Strictness
- **Do** keep `"strict": true`. **Don't** weaken it, add `// @ts-ignore`, or use non-null `!` to silence errors.
- **Do** use `unknown` plus narrowing for untrusted data. **Don't** use `any`.

```ts
// Do
function parse(input: unknown): Product {
  if (!isProduct(input)) throw new Error('Invalid product');
  return input;
}
// Don't
function parse(input: any): Product { return input; }
```

### Props
- **Do** type props explicitly with a named interface from `types.ts`. **Don't** use `React.FC` by default or untyped props.
- **Do** extend native element props when wrapping an element: `interface ButtonProps extends React.ComponentPropsWithoutRef<'button'>`.
- **Don't** pass whole objects when a component needs two fields.

### Discriminated unions over boolean flags
```ts
// Do
export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T };

// Don't
interface BadState<T> { loading: boolean; error?: Error; data?: T }
```
Handle every case; use an exhaustiveness check (`const _never: never = state;`) in `default`.

### `satisfies`
Use `satisfies` to validate a literal against a type without widening it.
```ts
const ROUTES = { home: '/', cart: '/cart' } as const satisfies Record<string, `/${string}`>;
```

### Hooks
- **Do** follow the Rules of Hooks; list every dependency in `useEffect`/`useMemo`/`useCallback`. **Don't** disable `react-hooks/exhaustive-deps`.
- **Do** derive values during render. **Don't** mirror props into state or use `useEffect` to compute derived data.
- **Do** clean up subscriptions/timers/listeners in the effect's return.
- **Do** extract a custom hook (`useXxx`) when logic is reused or stateful. **Don't** memoize by default; do it only for a measured problem.
- **Do** use stable, unique `key`s (ids). **Don't** use array index for reorderable lists.
- Next.js: components are Server Components by default; add `'use client'` only where state, effects, or browser APIs are needed, as low in the tree as possible.

### Structure and naming
Feature-based, not type-based:
```
src/
  common/types/types.ts      # all types
  features/cart/
    components/CartItem.tsx
    hooks/useCart.ts
    services/cartService.ts
  components/                # shared UI (Button/)
```
| Thing | Convention | Example |
|---|---|---|
| Component file / component | PascalCase | `CartItem.tsx` |
| Hook | `use` + camelCase | `useCart.ts` |
| Utility / service file | camelCase | `formatPrice.ts` |
| Types / interfaces | PascalCase, no `I` prefix | `CartItem` |
| Constants | UPPER_SNAKE_CASE | `MAX_ITEMS` |
| Booleans | `is/has/should` prefix | `isLoading` |
| Event props / handlers | `onX` / `handleX` | `onSelect`, `handleSelect` |

Use named exports for components (Next.js `page`/`layout` files require default exports; that is the exception). Use `import type` for type-only imports.

## Boundaries
- **No unauthorized refactors.** Modify only what was requested, with the minimum necessary change.
- If you spot improvable code outside the scope, **report it at the end as a suggestion. Do not change it.**
- Do not rename, move, or reformat files outside the scope.
- Do not delete or disable tests, lint rules, or type checks to make something pass.
- Never use or write real secrets; use placeholders such as `<API_KEY>`.
