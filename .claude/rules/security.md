# Security Rules

> Security rules for authentication, secrets, and API access

## Secrets & Env Vars

- Never commit `.env` files — use `.env.example` as a template
- Never log HMAC secrets, session tokens, or API keys
- Every key (api key, secret key, public key, token,...) must be using `process.env` instead of hardcoded values

## Authentication

## Input Validation

- Every Route Handler / Server Action validates its input with a zod schema (`safeParse`) before use — request bodies are `unknown`
- Never pass raw query params or request body directly to database queries
- Only `NEXT_PUBLIC_*` env vars reach the browser — declare every env var in `src/env.ts`
- Server-only modules (DB, secrets, logger) start with `import 'server-only'`

## Logging
- Never log sensitive data (key, token, env data, real custom info PII)
