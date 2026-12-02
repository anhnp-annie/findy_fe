---
paths:
  - "src/**/*.{ts,tsx}"
  - "__mocks__/**"
  - "jest.config.ts"
  - "jest.setup.ts"
---

# Testing

> Testing conventions and commands. Loaded whenever source or test files are touched — TDD applies to source, not only to test files.

## Commands (Jest + React Testing Library)

```bash
npm test                                                   # Watch mode
npm run test:ci                                            # Single run — use in quality gates / review
npm run test:coverage                                      # With coverage
npm run test:ci -- src/features/product                    # One folder
npm run test:ci -- src/lib/api-client.test.ts              # One file
```

Test files are colocated as `*.test.ts` / `*.test.tsx`.

## E2E (Playwright)

```bash
npm run test:e2e                  # starts `next dev` on :3100 (reuses a running one)
CI=true npm run test:e2e          # builds and runs the production server
npm run test:e2e -- e2e/products.spec.ts
npm run test:e2e:ui               # interactive UI mode
```

- Specs live in `e2e/*.spec.ts`; every user-facing flow of a story gets an e2e spec
- Use role/label locators; assert URL state (`toHaveURL`) for filters/pagination
- Specs that need the backend use `test.skip(!hasBackend, NEEDS_BACKEND)` (`e2e/helpers.ts`) and run only with `E2E_USER_EMAIL` / `E2E_USER_PASSWORD`; create data with unique names (e.g. `Date.now()`), never assume an exact list after mutations
- `.claude/bin/pw` (playwright-cli) is for interactive exploration; `npm run test:e2e` is the regression suite

## Tooling

- `src/test-utils/render-with-providers.tsx` — `renderWithProviders(ui, { locale, searchParams })` wraps QueryClient (retry off), i18n, nuqs testing adapter and `<Suspense>`. Use it for every component test.
- MSW (`src/test-utils/msw/`) mocks HTTP at the network boundary. Default handlers live in `handlers.ts`; override per test with `server.use(...)`. Unhandled requests fail the test.
- `__mocks__/zustand.ts` resets every Zustand store after each test — never reset stores by hand.
- Route Handlers: add the `@jest-environment node` docblock and call the exported `GET`/`POST` with a `NextRequest`.
- `server-only` is mapped to an empty module in Jest, so server code can be unit tested.
- ESM-only packages must be added to `ESM_PACKAGES` in `jest.config.ts`.
- `jest.setup.ts` must not import feature barrels or components (it would load them before a test's `jest.mock`). Fixtures import from `types` files only.

## Rules

- Always write tests for **all components, hooks, stores and route handlers**
- Test behavior, not implementation — assert on outputs and side effects, not internal calls
- Each test should have a single clear assertion
- Use `describe` blocks to group related scenarios
- Mock only at system boundaries: HTTP via MSW, `next/navigation` via `jest.mock`. Never mock TanStack Query hooks or Zustand stores
- Query elements by role / label / text (what the user sees), not by class or test id
