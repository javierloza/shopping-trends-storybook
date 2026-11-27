# Setup checklist (Jest + RTL + MSW)

Inspect first; propose only what is missing; wait for approval. Do not install without confirmation.

## Dependencies
Expected: `jest`, `jest-environment-jsdom`, `@types/jest`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`.
Likely missing: **`msw`** (propose `npm i -D msw`).

## jest.config.ts (Next.js)
Use `next/jest` with `testEnvironment: 'jsdom'`, `setupFilesAfterEnv: ['<rootDir>/jest.setup.ts']`, a `moduleNameMapper` for `@/*`, and ignore `e2e/`. Propose `resetMocks`/`restoreMocks: true` if absent.

## MSW (v2 API) with Jest + jsdom
jsdom lacks some Node globals MSW needs (`fetch`, `Response`, `TextEncoder`, `BroadcastChannel`). Verify against the MSW docs ("Node.js integration", Jest section) for the installed version before writing it; typically a custom jest environment or polyfill in a `jest.polyfills.ts` loaded via `setupFiles` is required. Propose this as part of the change list.

Typical layout:
```
src/mocks/handlers.ts   # default happy-path handlers
src/mocks/server.ts     # setupServer(...handlers)
jest.setup.ts           # lifecycle below
```
```ts
// jest.setup.ts
import '@testing-library/jest-dom';
import { server } from '@/mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```
Handler/server files hold no exported types; shared types come from `@/common/types/types`.

## Path alias
`@/*` must resolve in both `tsconfig.json` and Jest `moduleNameMapper` so `@/common/types/types` works.
