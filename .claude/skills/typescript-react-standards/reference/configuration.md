# Configuration checklist

Inspect, then propose only what is missing. Wait for approval before applying. Do not install anything without confirmation.

| Item | Check | If missing, propose |
|---|---|---|
| Strict TS | `tsconfig.json` has `"strict": true` | enable it |
| Extra safety (optional) | `noUncheckedIndexedAccess`, `noImplicitOverride` | suggest, do not force |
| typescript-eslint | present via `eslint-config-next/typescript` or direct | add `typescript-eslint` rules, e.g. `no-explicit-any`, `consistent-type-imports` |
| Hooks lint | `react-hooks/*` rules enabled (included in `eslint-config-next`) | enable |
| Path alias | `"paths": { "@/*": ["./src/*"] }` so `@/common/types/types` resolves | add it (also in `jest.config.ts` `moduleNameMapper`) |
| Types file | `src/common/types/types.ts` exists | propose creating it |
| Scripts | `typecheck` (`tsc --noEmit`), `lint` | add |

Optional ESLint rule to enforce the types-file rule (propose, do not apply unasked): restrict `export type` / `export interface` outside `src/common/types/types.ts` using `no-restricted-syntax` with selectors `ExportNamedDeclaration > TSTypeAliasDeclaration` and `ExportNamedDeclaration > TSInterfaceDeclaration`, with an override that turns it off for that file.
