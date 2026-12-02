---
paths:
  - "src/**/*.{ts,tsx}"
  - "next.config.ts"
---

# Next.js Architecture

> Next.js 16 App Router with Cache Components. APIs differ from older Next.js — read `node_modules/next/dist/docs/` before using an API you are unsure about.

## Folder structure

```
src/
  app/                 # routes — no locale segment; root layout is static, AppShell reads the locale
  app/api/             # Route Handlers
  components/common/   # cross-feature UI (header, locale switcher)
  components/ui/       # shadcn/ui primitives — generated, add via `npx shadcn@latest add <name>`
  features/<name>/     # domain module: types, schemas, api, queries, hooks, store, components
  features/<name>/server/  # server-only code (DB / repository), imported via '@/features/<name>/server'
  i18n/                # config, provider, locales/<locale>/<ns>.json; i18n/server for Server Components
  lib/                 # api-client, query-client; lib/logger is server-only
  providers/           # client providers mounted in the root layout
  test-utils/
  proxy.ts             # was middleware.ts before Next 16
```

## Cache Components rules (`cacheComponents: true`)

- Read runtime data (`searchParams`, `params` without `generateStaticParams`, `cookies()`, `headers()`, `getLocale()`) **inside `<Suspense>`**: pass the promise down and `await` it in a child component
- `Date.now()`, `Math.random()`, `crypto.randomUUID()`, TanStack `dehydrate()` during render → call `await connection()` first, or move to a Client Component
- Route segment configs `dynamic`, `revalidate`, `fetchCache`, `dynamicParams`, `runtime` are not allowed — use `'use cache'` + `cacheLife` / `cacheTag`, or `connection()`
- `generateStaticParams` must return at least one param
- Client components using `useSearchParams` / nuqs / `usePathname` must be inside `<Suspense>`
- Check `next dev` output for instant-navigation validation errors; `export const instant = false` only for segments that cannot render (e.g. a catch-all that calls `notFound()`)

## State management

| State | Tool |
| --- | --- |
| Server data, first render | Server Component reads the data source directly, or prefetches into TanStack Query |
| Server data on the client (pagination, refetch, mutation) | TanStack Query — `queries.ts` (keys + `queryOptions`) and `hooks.ts` |
| URL state (filter, sort, page) | nuqs — parsers in `search-params.ts`, shared by server loader and client hook |
| Global UI state | Zustand — `features/<name>/store.ts` |
| Form state | react-hook-form + zod schema from `schemas.ts` |
| Local UI state | `useState` |

- Never copy API data into Zustand
- Always select from stores: `useStore((s) => s.field)`; use `useShallow` for multiple fields
- `persist` stores use `skipHydration: true` + `rehydrate()` in an effect
- Server prefetch pattern: `makeQueryClient()` → `client.query({ ...options, queryFn: serverFn }).catch(() => undefined)` (not awaited) → `<HydrationBoundary state={dehydrate(client)}>` (pending queries stream to the client). `prefetchQuery` / `fetchQuery` / `ensureQueryData` are deprecated — use `query()`; ESLint `no-deprecated` blocks them
- After a mutation, `invalidateQueries({ queryKey: <feature>Keys.lists() })`

## i18n

- No locale in URLs or links (`/products`, never `/vi/products`)
- Locales and namespaces: `src/i18n/config.ts` (`LOCALES`, `LIST_NS_I18N`, `LOCALE_COOKIE`). JSON per namespace in `src/i18n/locales/<locale>/<ns>.json`; add a locale's loader to `load-locale-resources.ts`
- Server: `getLocale()` = `NEXT_LOCALE` cookie → `Accept-Language` → default; `const { t } = await getTranslation('<ns>')` from `@/i18n/server` (request-time, inside `<Suspense>`)
- Client: `useTranslation(['<ns>'])`; switch with `useLocale().changeLocale(next)` — never set the cookie or call `router.refresh()` yourself, `LocaleSync` does it on `languageChanged`
- zod error messages are i18n keys (`validation.*` in `common`), translated at render time
- A new key must be added to **every** locale file (`npm run i18n:check`)

## Auth (backend-issued JWT, httpOnly cookies)

The backend issues, owns and verifies tokens; the browser calls it directly. This app never signs or verifies JWTs. Never tied to folders/route groups.

- Contract and cookie names: `features/auth/config.ts` (`AUTH_ENDPOINTS`, `ACCESS_TOKEN_COOKIE`, `REFRESH_TOKEN_COOKIE`). Never read tokens in client JS — they are httpOnly
- Browser → backend: `apiClient` (`@/lib`) — `credentials: 'include'`, one shared refresh on 401, then retry
- Next server → backend: `serverApiClient` (`@/lib/server-api`) — forwards the visitor's cookies; request-time, inside `<Suspense>`
- `proxy.ts` — optimistic, cookie presence only: no `access_token` but a `refresh_token` → `refreshTokens()` server-side and forward `Set-Cookie`; redirect guests on `PROTECTED_PATHS` to `/login?next=…`. Relies on the backend setting the access cookie's Max-Age = token lifetime
- `features/auth/server/session-user.ts` — `getSessionUser()` = backend `GET /auth/me` (authoritative, fails closed), `requireUser()` redirects. Protected UI: `<Suspense><AuthGuard>…</AuthGuard></Suspense>`
- In a `try/catch` around request-time APIs (`cookies()`, `redirect()`), call `unstable_rethrow(error)` first so Next.js control-flow errors are not swallowed
- After login/logout: `router.refresh()` + `queryClient.clear()` (see `features/auth/hooks.ts`)
- Unit tests mock the backend with MSW at `API_URL` / `NEXT_PUBLIC_API_URL`; e2e specs that need a backend run only with `E2E_USER_EMAIL` / `E2E_USER_PASSWORD`

## Not found

- Unmatched URL → `app/not-found.tsx`; missing resource → `notFound()` → nearest `not-found.tsx`. No catch-all route tricks

## UI

- Build UI from `@/components/ui` (Button, Input, Field*, NativeSelect, Card, Badge, Skeleton…); do not hand-roll primitives
- Links that look like buttons: `<Link className={buttonVariants({ variant })}>`
- Forms: `Field` + `FieldLabel htmlFor` + `Input id aria-invalid` + `FieldError`; use `NativeSelect` with `register()`
- Class merging: `cn()` from `@/lib/utils` (re-exports the `cn` package)
- Theme tokens are CSS variables in `src/app/globals.css` (`bg-background`, `text-muted-foreground`, …) — avoid raw Tailwind colors

## Barrels

- Every folder has an `index.ts`, except route folders under `src/app/` and test folders (`e2e/`)
- A feature barrel exports client-safe code only. Server-only code lives in a `server/` subfolder with its own barrel and starts with `import 'server-only'`
