# Next.js Boilerplate

Next.js 16 (App Router, Cache Components) · TypeScript strict · Tailwind CSS 4 + shadcn/ui · TanStack Query · Zustand · nuqs · react-hook-form + zod · i18next · Jest + RTL + MSW · Playwright.

## Getting started

```bash
nvm use                # Node 24+
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000 → redirects to /<locale>
```

## Scripts

| Script                               | Purpose                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `dev` / `build` / `start`            | Next.js dev server, production build, production server                  |
| `lint` / `lint:fix`                  | ESLint, zero warnings allowed                                            |
| `prettier` / `prettier:fix`          | Check / write formatting                                                 |
| `type-check`                         | Regenerate route types + `tsc --noEmit`                                  |
| `test` / `test:ci` / `test:coverage` | Jest (watch / single run / coverage)                                     |
| `test:e2e` / `test:e2e:ui`           | Playwright (starts the dev server; `CI=true` builds and runs production) |
| `i18n:check`                         | Every locale has the same keys for every namespace                       |

## Structure

```
src/
  app/[locale]/                 # pages under the locale root layout
    products/                   # list (server prefetch + client cache), [id] detail, new (form)
    (auth)/login/               # route group with its own layout
    [...notFound]/              # unknown URLs → localized not-found
  app/api/                      # Route Handlers: health, products (in-memory mock)
  components/common/            # header, locale switcher
  components/ui/                # shadcn/ui primitives (npx shadcn@latest add <name>)
  features/product/             # types, schemas, api, queries, hooks, store, components, server/
  features/auth/                # login form demo
  i18n/                         # config, provider, locales/<locale>/<ns>.json, server/
  lib/                          # api-client, query-client, logger/ (server only)
  providers/                    # QueryClient + i18n + nuqs providers
  test-utils/                   # renderWithProviders, MSW server/handlers/fixtures
  env.ts                        # validated env vars (@t3-oss/env-nextjs + zod)
  proxy.ts                      # locale redirect (formerly middleware.ts)
e2e/                            # Playwright specs
scripts/                        # check-i18n.mjs
```

## State management

| State                     | Tool                  | Where                                    |
| ------------------------- | --------------------- | ---------------------------------------- |
| Server data on the client | TanStack Query        | `features/<name>/queries.ts`, `hooks.ts` |
| URL state (filter, page)  | nuqs                  | `features/<name>/search-params.ts`       |
| Global UI state           | Zustand               | `features/<name>/store.ts`               |
| Forms                     | react-hook-form + zod | `features/<name>/schemas.ts`             |

Full conventions: [.claude/rules/nextjs.md](.claude/rules/nextjs.md).

## UI components

shadcn/ui (`base-nova` style, Base UI primitives) lives in `src/components/ui/`. Add more with `npx shadcn@latest add <component>`, then export it from `src/components/ui/index.ts`. Generated files keep shadcn's style; ESLint relaxes style-only rules for that folder.

## Adding a feature

1. Copy the shape of `src/features/product/`.
2. Add routes under `src/app/[locale]/<feature>/`.
3. Add a namespace to `LIST_NS_I18N` and a JSON file per locale in `src/i18n/locales/`, then run `npm run i18n:check`.
4. Replace the in-memory repository in `features/<name>/server/` with your real data source, or point `NEXT_PUBLIC_API_URL` at an external backend.

## Docker

```bash
docker build -t nextjs-boilerplate .
docker run -p 3000:3000 nextjs-boilerplate
```

The image uses `output: 'standalone'` (enabled by `BUILD_STANDALONE=true` in the Dockerfile) and exposes `/api/health` for health checks.

## Commits

Conventional commits are enforced by commitlint: `feat(product): add filter by status`. Husky runs ESLint + Prettier on staged files.
