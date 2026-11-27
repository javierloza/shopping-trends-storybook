---
name: jest-testing-standards
description: Use when creating, modifying, or reviewing Jest unit/component tests (Jest + React Testing Library + MSW) in this project. Covers behavior-focused tests, role-based queries, userEvent, AAA, MSW mocking, determinism, snapshots, and test types in src/common/types/types.ts.
---

# Jest + React Testing Library + MSW Standards

## Before you start
1. Inspect `package.json`, `jest.config.ts`, `jest.setup.ts`, `tsconfig.json`. Do not assume.
2. If required config or dependencies are missing (see [setup checklist](reference/setup.md)), **propose the changes as a list and wait for approval**. Do not install dependencies (e.g. `msw`) without confirmation.
3. Scope: Jest cannot render `async` Server Components. Test synchronous components, hooks, and utilities here; cover async Server Components with Playwright (see `playwright-e2e-standards`).

## Type definitions rule (mandatory)
Every type (including test helper types, factory return types, fixtures' shapes) lives in **`src/common/types/types.ts`**. Tests import from it:
```ts
import type { Product, CartState } from '@/common/types/types';
```
- Do not export types from test files or helpers. Add new ones to `types.ts` (grouped by domain, no duplicates).
- If the file does not exist, **propose creating it and wait for approval**.

## Rules (Do / Don't)

### Test behavior, not implementation
- **Do** assert what the user sees or what the public API returns. **Don't** assert state, props, internal calls, or CSS class names (unless the class is the public contract).
```tsx
// Do
expect(screen.getByRole('alert')).toHaveTextContent('Out of stock');
// Don't
expect(component.state.error).toBe(true);
```

### Queries: role first
Priority: `getByRole` (with `name`) > `getByLabelText` > `getByPlaceholderText` > `getByText` > `getByDisplayValue` > `getByTestId` (last resort).
- Use `getBy*` for presence, `queryBy*` to assert absence, `findBy*` for async appearance.
```tsx
// Do
screen.getByRole('button', { name: /add to cart/i });
// Don't
container.querySelector('.btn-primary');
```

### userEvent, not fireEvent
```tsx
// Do
const user = userEvent.setup();
await user.click(screen.getByRole('button', { name: /buy/i }));
// Don't
fireEvent.click(button);
```

### AAA (Arrange, Act, Assert)
Separate the three phases; one behavior per test; descriptive names (`it('shows an error when the request fails')`).
```tsx
it('adds the item to the cart', async () => {
  // Arrange
  const user = userEvent.setup();
  render(<ProductCard product={buildProduct()} />);
  // Act
  await user.click(screen.getByRole('button', { name: /add to cart/i }));
  // Assert
  expect(await screen.findByText(/added/i)).toBeInTheDocument();
});
```

### Async
- **Do** use `findBy*` or `waitFor` with a real assertion. **Don't** use arbitrary `setTimeout`/sleep, or put side effects inside `waitFor`.
- **Don't** wrap things in `act()` manually; RTL already does.

### Mocking: minimal, at the network boundary
- **Do** mock HTTP with MSW (`http`, `HttpResponse`); keep default happy-path handlers in one place and override per test with `server.use(...)`.
- **Don't** mock your own components/hooks or `fetch` directly. Mock only what you do not own or cannot run (time, randomness, browser APIs).
- Reset handlers after each test; fail on unhandled requests.
```ts
server.use(
  http.get('/api/products', () => HttpResponse.json({ message: 'boom' }, { status: 500 })),
);
```
Full setup in [reference/setup.md](reference/setup.md).

### Determinism
- No dependence on real network, wall-clock time, random values, or test order. Use `jest.useFakeTimers()` / `jest.setSystemTime()` when time matters and restore with `jest.useRealTimers()`.
- Each test sets up its own data via factories (`buildProduct({ price: 10 })`). No shared mutable state between tests.
- Use `jest.restoreAllMocks()` / `resetMocks` config so spies do not leak.

### Snapshots
- **Don't** snapshot whole component trees. **Do** use explicit assertions; small inline snapshots only for small, stable output (e.g. a serialized value).

## Boundaries
- **No unauthorized refactors.** Modify only what was requested, with the minimum necessary change.
- If you spot improvable code outside the scope, **report it at the end as a suggestion. Do not change it.**
- Do not rename, move, or reformat files outside the scope.
- Do not delete, skip (`it.skip`, `xit`), or weaken tests, lint rules, or type checks to make something pass. Fix the cause or report it.
- Never use or write real secrets or tokens; use placeholders such as `<TOKEN>` in fixtures and handlers.
