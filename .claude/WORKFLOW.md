# Claude Harness Workflow

## Plan. Work. Review. Ship.
## One Loop. Evidence at Every Step.

```
        ┌───────────────────────────────────────────────┐
        │  unknowns ←──────── 01 SPEC ────────────────── │ ← new feature / change request
        │                      ↓ PO review               │
        │                   02 PLAN                      │
        │                      ↓ DoD (TC file)           │
        │                   03 WORK ──┐                  │
        │                      ↓ TDD  │ review loop      │
        │                   04 REVIEW ┘ (auto, ≤3 round) │
        │                      ↓ PASS                    │
        │  release proof ← 05 RELEASE                    │
        └───────────────────────────────────────────────→ loop
```

---

## 01 — SPEC: Define the outcome and unknowns

**Slash command:** /spec [request hoặc path/US-*.md]

| | |
|---|---|
| Input | User request · Jira link · Existing US-*.md (refine mode) |
| Output | US-[id]-[name].md với DoD checklist + Open questions for PO |
| Hard gate | BLOCKED feasibility = stop, no file written |
| Harness | intake + story add |
| Next | PO resolves blocking questions → /plan |

Explore app hiện tại bằng browser thật qua `.claude/bin/pw` (rule `shared/browser-testing.md`).

---

## 02 — PLAN: Break down work with DoD and scope

**Slash command:** /plan <path/US-*.md>

| | |
|---|---|
| Input | Approved US-[id]-[name].md |
| Output | TC-[id]-[name].md (Definition of Done) + plan.md |
| Hard gate | Còn blocking questions = stop |
| Harness | story update in_progress |
| Next | Human review TC + plan → /work |

---

## 03 — WORK: Implement with TDD, then self-review until clean

**Slash command:** /work <path/US-*.md>

| | |
|---|---|
| Input | US-*.md + TC-*.md + plan.md |
| Output | Working code + unit tests + REVIEW PASS |
| Hard gates | Quality gate (lint/types/build/tests) → i18n gate → Review loop PASS |
| Harness | story update --unit 1 / --integration 1 |
| Next | /release |

Iron Law: NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST.

**Review loop (tự động):** sau quality gate, /work spawn subagent `reviewer` (`.claude/agents/reviewer.md`, context mới, read-only). `REVIEW_VERDICT: FAIL` → /work fix từng critical bằng TDD → gate → re-review (kèm issue round trước để verify). `PASS` → handoff. Quá 3 round vẫn FAIL → STOP, báo user. User không cần gọi /review.

---

## 04 — REVIEW: Independent review and quality gates

**Slash command:** /review <path/US-*.md> (standalone — tùy chọn)

| | |
|---|---|
| Input | Implemented code |
| Output | `REVIEW_VERDICT: PASS | FAIL` + CRITICAL/MINOR list với file:line |
| Hard gate | Zero lint warnings, zero TS errors, tests pass, build OK, i18n keys đủ trên sheet |
| Harness | decision add (nếu architectural choice) |
| Next | PASS → /release · FAIL → /work (tự loop lại) |

Dimensions: Correctness · Security · Code quality · Tests · Patterns (Polaris React, RTK Query, i18n, query params, cross-repo sync).
Chạy standalone khi muốn re-review thủ công hoặc review code không đi qua /work.

---

## 05 — RELEASE: Package evidence and ship with confidence

**Slash command:** /release <path/US-*.md> [+ URL đầy đủ của app nếu Browser mode]

| | |
|---|---|
| Input | Reviewed code + TC file (+ full app URL với query params cho Browser mode) |
| Output | DONE story (all PASS) hoặc DRAFT (any FAIL) + harness trace + session summary HTML |
| Hard gate | All TC cases run (never halt on first FAIL) |
| Harness | story update implemented + trace + score-trace |
| Next | DONE → loop lại cho feature tiếp theo |

Ordered checkpoints: A (run) → B (write results) → C (sync docs) → D (regression) → E (indexes) → F (verdict) → G (harness) → H (report) → I (session summary, hỏi user).

Browser mode: chỉ `pw` (headed Chrome, profile ở root), navigation đầu tiên là URL đầy đủ user đưa, mọi `goto` sau tự giữ params — hook `playwright-guard` enforce.

---

## Change Request Flow

```
⬡ harness intake --type change_request
  → /spec <path/US-*.md>   refine mode: update acceptance criteria
  → /plan <path/US-*.md>   append TC cases (append-only, không renumber)
  → /work                  TDD + review loop
  → /release               re-run ALL TC cases (kể cả cases cũ)
```

**Không bao giờ implement trực tiếp mà bỏ qua Spec + Plan.**

---

## Evidence at Every Step

| Step | Evidence |
|------|---------|
| Spec | US file với feasibility proof |
| Plan | TC file (DoD) + plan.md |
| Work | Unit tests passing, harness proof matrix, REVIEW_VERDICT PASS (round N) |
| Review | Quality gate logs, verdict block |
| Release | TC results, synced docs, harness trace (score ≥ 2/3), session summary (diff vs merge-base default branch) |

---

## Enforcement ngoài prompt (hooks — `.claude/settings.json`)

| Hook | Script | Tác dụng |
|---|---|---|
| PreToolUse Bash | `.claude/hooks/playwright-guard.js pre` | Chặn `playwright-cli` gọi trực tiếp, `--extension`, điều hướng bằng JS |
| PostToolUse Bash | `.claude/hooks/playwright-guard.js post` | Cảnh báo khi `Page URL:` mất query params |
