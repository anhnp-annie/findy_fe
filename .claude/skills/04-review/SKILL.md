---
name: review
description: >
  Phase 04 — REVIEW. Independent review và quality gates trước khi Release. Kiểm tra correctness, security, patterns, tests, i18n. Hard-gate: phải pass tất cả gates. Được /work gọi tự động qua reviewer subagent (embedded mode); gọi thủ công khi muốn re-review. Trigger: /review <path/US-*.md>
---

OUTPUT LANGUAGE: Vietnamese free text, English code/commands/paths/enums.

## Overview

Purpose: "Independent review and quality gates"
Input: implemented + quality-gated code từ Work phase
Method: độc lập review code chống lại US/TC + rules, không dựa trên trí nhớ người implement
Hard-gate: TẤT CẢ quality gates phải pass trước Release
Outcome: PASS → /release · FAIL → /work fix (tự động nếu đang trong Review loop của /work)

## Hai mode

| Mode | Ai chạy | Khi nào | Khác biệt |
|---|---|---|---|
| **Embedded** | `reviewer` subagent (`.claude/agents/reviewer.md`) do `/work` spawn | Tự động sau quality gate của /work, lặp tới PASS | Chỉ report, kết thúc bằng block `REVIEW_VERDICT`. Không sửa code, không harness. |
| **Standalone** | Main agent khi user gõ `/review` | User muốn re-review, hoặc code không qua /work | Có thêm Step 3 harness decision + Step 5 handoff. Vẫn nên spawn `reviewer` subagent để giữ tính độc lập; main agent tổng hợp. |

Trong cả hai mode: review là **read-only** với production code.

## Step 0 — Context

- Đọc US + TC + plan.md của story.
- Đọc rules liên quan tới file trong diff: `.claude/rules/shared/*.md`, `code-style.md`, `nextjs.md`, `security.md`, `testing.md`.

## Step 1 — Quality Gates (run first)

```bash
npm run lint && npm run prettier && npm run type-check
npm run test:ci
npm run i18n:check
npm run build
npm run test:e2e        # story có UI flow
```

Hard requirements: zero lint warnings (`--max-warnings=0`), zero TypeScript errors, all tests pass, build OK, mọi locale đủ key.

→ Gate fail = `REVIEW_VERDICT: FAIL` với issue critical tương ứng (không review tiếp phần còn lại một cách hời hợt — vẫn review, nhưng verdict là FAIL).

## Step 2 — Code Review Dimensions

Lấy diff của **toàn bộ feature** (không chỉ commit cuối) trong mỗi repo:

```bash
DEFAULT_BRANCH=$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null | sed 's@^origin/@@')
BASE=$(git merge-base HEAD "$DEFAULT_BRANCH")
git diff "$BASE" --stat
git diff "$BASE"            # bao gồm working tree chưa commit
```

**A. Correctness**
- Từng acceptance criterion trong US có được implement? Edge cases từ TC file có được handle?
- Logic ngày/giờ (timezone, DST, cut-off) đúng với rule hiện có của app?

**B. Security** (OWASP Top 10 + `.claude/rules/security.md`)
- Không hardcode secrets/keys — `process.env`
- Route Handler validate input bằng zod (`safeParse`) trước khi dùng; endpoint cần auth phải check session
- Không raw query với user input; không `dangerouslySetInnerHTML`; server-only code có `import 'server-only'`
- Không log PII/token

**C. Code Quality** (`code-style.md`, `shared/naming-conventions.md`)
- DRY, functions nhỏ, tên descriptive theo convention (`I*`, `E*`, `is/has/should*`, `handle*`)
- Không commented-out code, không `console.*` (dùng `logger` từ `@/lib/logger`)
- Barrel `index.ts` cho folder mới

**D. Tests** (`testing.md`)
- Function/method mới có unit test; cover edge cases từ TC
- Không mock database trong integration tests; mock chỉ ở system boundary
- Test assert behavior, không assert implementation

**E. Patterns**
- Feature module theo cấu trúc `src/features/product/` (types, schemas, api, queries, hooks, store, components, server/)
- Server data qua TanStack Query (`queryOptions` + key factory, invalidate sau mutation); Zustand chỉ giữ UI state; URL state qua nuqs
- Cache Components: runtime data (`searchParams`, `params`, `cookies`) đọc trong `<Suspense>`; không dùng `dynamic`/`revalidate` segment config (`rules/nextjs.md`)
- UI primitives dùng `src/components/ui` (shadcn/ui), không tự viết lại button/input
- Text hiển thị đều qua `t()` (`getTranslation` ở server, `useTranslation` ở client) — hardcoded string = critical
- API contract đổi → Route Handler + `types.ts`/`schemas.ts` + `api.ts` + `queries.ts` đã sync? (`shared/git-workflow.md`)

## Step 3 — Harness checks (standalone mode only)

```bash
node .claude/harness/harness.js query matrix
```

Có architectural decision đáng kể → `harness.js decision add` + viết `docs/decisions/NNNN-[title].md` (template `.claude/harness/templates/decision.md`). Embedded mode: chỉ ghi `DECISION_SUGGESTED: <title>` trong MINOR để main agent xử lý.

## Step 4 — Verdict (bắt buộc đúng format)

```
REVIEW_VERDICT: PASS | FAIL
ROUND: <n>
CRITICAL:
  - [C1] <repo>/<file>:<line> — <issue> — <why critical> — <fix hint>
MINOR:
  - [M1] <repo>/<file>:<line> — <note>
GATES: lint=<pass|fail> types=<pass|fail> tests=<pass|fail> build=<pass|fail> i18n=<pass|fail|n/a>
```

- **FAIL** ⇔ ≥ 1 CRITICAL hoặc ≥ 1 gate fail. Critical = security, correctness vs US/TC, gate đỏ, hardcoded UI string, thiếu i18n key, mất query params, không có test cho logic mới.
- **PASS** = không critical; MINOR là notes non-blocking (style, naming nhỏ, gợi ý refactor).
- Mỗi issue phải có `file:line` cụ thể. Không có issue mơ hồ kiểu "nên xem lại".
- Round n > 1: đầu block CRITICAL/MINOR ghi trạng thái từng issue round trước: `[C1] FIXED` / `[C1] STILL OPEN — <lý do>`.

## Step 5 — Handoff (standalone mode)

```
REVIEW complete
Verdict: PASS | FAIL — N critical, N minor
⬡ Harness: decision add (nếu có)

Next: /release <path/US-*.md>        [PASS]
OR:   /work <path/US-*.md> để fix    [FAIL — /work sẽ tự chạy lại review loop]
```

## Rules

- Review là independent — check against US/TC/rules, không phải memory
- Security review và i18n gate không bao giờ bị skip
- Quality gates là hard gates (zero tolerance)
- Không sửa production code trong Review — chỉ report (fix thuộc /work)
- Diff luôn lấy từ merge-base với default branch (dynamic, không hardcode main/develop)
- Không auto-commit
