# Git Workflow

> Git branching strategy, conventional commit format, and pre-commit hooks

## Branch Naming

- `feature/<issue_id>/<feature_summary>` — branched from `main` (repos have only `main` + `develop`, no `staging`)
- `feature/<issue_id>/<feature_summary>-dev` — branched from `develop`, feature commits cherry-picked onto it (new commits, never amend) to deploy to the dev environment; `develop` carries unreleased work, so never branch features from it
- `hotfix/<version>/<fix_summary>` — branched from `main`

## Commit Format

Enforced by commitlint: `<type>(<scope>): <subject>`

Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

Examples:

- `feat(rule): add zipcode range support`
- `fix(checkout-ui): correct date calculation for DST`
- `refactor(frontend): extract rule matching into hook`

## Pre-Commit Hooks (Husky)

Husky runs lint-staged on commit (ESLint + Prettier on staged files) and commitlint on the commit message.
`npm run lint` enforces `--max-warnings 0` — zero warnings allowed.

## API Contract Sync Rule

When an API endpoint or response shape changes, update in the same commit: the Route Handler (`src/app/api/**`), the feature `types.ts` / `schemas.ts`, the client fetchers in `features/<name>/api.ts`, and the query keys/options in `queries.ts`. If the backend is an external service, keep `features/<name>/types.ts` in sync with its contract.
