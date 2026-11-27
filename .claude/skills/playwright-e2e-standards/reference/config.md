# Config checklist (Playwright)

Inspect first; propose only what is missing; wait for approval. Do not install anything without confirmation.

| Item | Recommended | Notes |
|---|---|---|
| `testDir` | `./e2e` | Jest config must ignore `e2e/` |
| `use.trace` | `'on-first-retry'` or `'retain-on-failure'` | trace on failure |
| `use.screenshot` | `'only-on-failure'` | |
| `retries` | `process.env.CI ? 2 : 0` | |
| `forbidOnly` | `!!process.env.CI` | blocks committed `test.only` |
| `fullyParallel` | `true` | enforces independence |
| `webServer` | `npm run dev` (or build + start in CI) with `reuseExistingServer: !process.env.CI` | |
| Auth | `setup` project + `use.storageState: 'playwright/.auth/user.json'` | needs `dependencies: ['setup']` |
| `.gitignore` | `playwright/.auth/`, `test-results/`, `playwright-report/` | |
| Alias `@/*` | Playwright reads `tsconfig.json` `paths`, so `@/common/types/types` should resolve | verify with a type-only import |
| Browsers | `npx playwright install` | only with confirmation |

Current state of this repo: `playwright.config.ts` has `trace: 'on-first-retry'`, `forbidOnly`, CI retries, and `webServer`; it has no `storageState`/setup project and no `screenshot` setting. Propose these if auth flows are needed.
