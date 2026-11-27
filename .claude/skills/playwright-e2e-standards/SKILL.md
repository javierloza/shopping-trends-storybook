---
name: playwright-e2e-standards
description: Use when creating, modifying, or reviewing Playwright end-to-end tests (e2e/ folder, playwright.config.ts) in this project. Covers role-based locators, web-first assertions, fixtures/Page Objects, storageState auth, traces, test independence, and types in src/common/types/types.ts.
---

# Playwright E2E Standards

## Before you start
1. Inspect `package.json`, `playwright.config.ts`, the `e2e/` folder, and `tsconfig.json`. Do not assume.
2. If config is missing or weak (see [config checklist](reference/config.md)), **propose the changes as a list and wait for approval**. Do not install dependencies or browsers without confirmation.
3. Use Playwright for flows through the real app, including async Server Components that Jest cannot render.

## Type definitions rule (mandatory)
Every type (fixture types, Page Object option types, test data models, shared unions) lives in **`src/common/types/types.ts`** and is imported from there:
```ts
import type { TestUser } from '@/common/types/types';
```
- Do not export types from spec files, fixtures, or page objects. Add new ones to `types.ts` (grouped by domain, no duplicates).
- If the file does not exist, **propose creating it and wait for approval**.
- The `@/*` alias must resolve for Playwright; verify before relying on it (see config checklist).

## Rules (Do / Don't)

### Locators: user-facing first
Priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` (last resort). Avoid CSS/XPath tied to structure.
```ts
// Do
await page.getByRole('button', { name: 'Add to cart' }).click();
// Don't
await page.locator('div.card > button:nth-child(2)').click();
```

### Web-first assertions (auto-retrying)
```ts
// Do
await expect(page.getByRole('status')).toHaveText('Added');
await expect(page).toHaveURL(/\/cart$/);
// Don't
expect(await page.getByRole('status').textContent()).toBe('Added'); // no retry
expect(await el.isVisible()).toBe(true);
```

### No fixed waits
- **Don't** use `page.waitForTimeout()`. **Don't** use `networkidle` as a readiness signal.
- **Do** rely on auto-waiting and web-first assertions; wait for a specific response with `page.waitForResponse` or `expect(...).toBeVisible()` when needed.

### Fixtures and Page Objects
- Put repeated setup in fixtures via `test.extend` (e.g. `cartPage`, `authenticatedPage`). Page Objects expose actions and locators, not assertions about unrelated pages.
```ts
// e2e/fixtures.ts
import { test as base } from '@playwright/test';
import { CartPage } from './pages/CartPage';

export const test = base.extend<{ cartPage: CartPage }>({
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});
export { expect } from '@playwright/test';
```
(If the fixtures object needs a named type, define it in `types.ts` and import it.)

### Authentication with storageState
Log in once in a setup project, save to `playwright/.auth/user.json`, reuse via `use.storageState`. Do not log in through the UI in every test. Add `playwright/.auth/` to `.gitignore`. Credentials come from environment variables, never from source (placeholders only: `<E2E_USER>`, `<E2E_PASSWORD>`).

### Test independence
- Each test creates (or seeds) its own data and does not depend on another test's result or order. Tests must pass with `--workers=N` and with `--grep` on a single test.
- Do not share mutable state across tests; use `test.beforeEach` or fixtures. Use `test.step` for readable multi-stage flows.

### Traces and diagnostics
Configure `trace: 'on-first-retry'` (or `'retain-on-failure'`), `screenshot: 'only-on-failure'`, and retries in CI. Debug with `npx playwright show-trace`. Do not leave `page.pause()` or `test.only` committed (`forbidOnly` in CI).

### Network
Mock only third-party or unstable dependencies with `page.route`; keep the app's own backend real in E2E where feasible.

## Boundaries
- **No unauthorized refactors.** Modify only what was requested, with the minimum necessary change.
- If you spot improvable code outside the scope, **report it at the end as a suggestion. Do not change it.**
- Do not rename, move, or reformat files outside the scope.
- Do not delete, skip (`test.skip`, `test.fixme`), or weaken tests, lint rules, or type checks to make something pass. Fix the cause or report it.
- Never use or write real secrets, tokens, or credentials; use placeholders and environment variables.
