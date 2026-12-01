---
name: plan
description: >
  Phase 02 — PLAN. Dùng sau khi Spec được PO approve (blocking questions resolved). Break down work: viết TC file (Definition of Done) + implementation plan. Hard-stop nếu US còn blocking questions. Trigger: /plan <path/US-*.md>
---

# Phase 02 — PLAN

## Overview

**Purpose:** Break down work with DoD and scope.

**Inputs:** Approved US-[id]-[name].md — không còn blocking questions chưa resolve.

**Outputs:**
- A) `TC-[id]-[name].md` — Definition of Done (test cases)
- B) `docs/features/[group]/US-[id]-[name]/plan.md` — implementation breakdown

**Hard-gate:** Không bắt đầu Work phase nếu thiếu MỘT TRONG HAI output trên.

**DoD concept:** TC file = Definition of Done. Story đạt `DONE` khi Release phase pass TẤT CẢ non-BYPASS TC cases.

**OUTPUT LANGUAGE:** Nội dung tự do viết bằng **tiếng Việt có dấu**. Giữ tiếng Anh cho YAML keys, enum values, paths, commands, section headings, IDs.

---

## Flow at a glance

```
1. Load + sanity-check US file
2. Run harness query matrix
3. Write TC file (DoD)
4. Write plan.md (implementation breakdown)
5. ⬡ Harness story update in_progress
6. Update indexes
7. Handoff → /work
```

---

## Steps (detailed)

### Step 1 — Load and sanity-check US file

- Đọc toàn bộ `US-[id]-[name].md`
- Kiểm tra `## Open questions for PO`: không có blocking question chưa resolve
  - Nếu còn blocking question: **STOP** → output:
    ```
    STOP: Resolve blocking PO questions trước, rồi re-run /plan
    ```
- Kiểm tra `feasibility.verdict`: không phải `BLOCKED`
  - Nếu `BLOCKED`: **STOP** → output:
    ```
    STOP: Story có verdict BLOCKED — không thể plan. Quay lại /explore-story.
    ```
- Run harness:
  ```bash
  node .claude/harness/harness.js query matrix
  ```

---

### Step 2 — Write TC file (Definition of Done)

**Path:** `docs/features/[group]/US-[id]-[name]/TC-[id]-[name].md`

#### New TC file (story chưa có TC)

Viết theo cấu trúc 3 sections bắt buộc:

```markdown
Last run: PENDING
Last synced: YYYY-MM-DD

<!-- Mode: UI (Browser) | Backend (Integration) | Mixed -->

## HAPPY

### TC-[id]-[name]-H01
- type: happy_path
- test-result: PENDING
- test-result-note: ""

**Steps:**
1. [Actor-facing action — click, type, HTTP call, etc.]
2. ...

**Expected result:** [Observable output — toast, status code, DB row, log line]

---

## EDGE

### TC-[id]-[name]-E01
- type: edge_case
- test-result: PENDING
- test-result-note: ""

**Steps:**
1. ...

**Expected result:** ...

---

## ERROR

### TC-[id]-[name]-R01
- type: error_case
- test-result: PENDING
- test-result-note: ""

**Steps:**
1. ...

**Expected result:** ...
```

#### Append mode (change request — story đã có TC file)

- **CHỈ thêm** cases mới, dùng số tiếp theo trong chuỗi hiện có.
- **KHÔNG** sửa hoặc xóa cases đã có.
- Cases không còn applicable: mark `test-result: BYPASS` kèm `test-result-note` giải thích lý do bằng tiếng Việt.

#### Quy tắc từng case

- **ID prefix:** `H` = HAPPY, `E` = EDGE, `R` = ERROR
  - Ví dụ: `TC-[id]-[name]-H01`, `TC-[id]-[name]-E02`, `TC-[id]-[name]-R01`
- Mọi case mới: `test-result: PENDING`, `test-result-note: ""`
- **Steps:** actor-facing actions (click, type, HTTP call) — KHÔNG phải internal code
- **Expected result:** observable output (toast, status code, DB row, log line)
- **Mode note** ở header file: `UI (Browser)` / `Backend (Integration)` / `Mixed`

#### Coverage checklist

| Section | Yêu cầu tối thiểu |
|---------|-------------------|
| HAPPY   | ≥1 case per acceptance criterion; ≥1 per distinct entry point |
| EDGE    | Boundaries (min/max, empty, unicode, concurrent), async interactions |
| ERROR   | Invalid inputs, unauthorized access, missing prerequisites, system failures |

---

### Step 3 — Write plan.md

**Path:** `docs/features/[group]/US-[id]-[name]/plan.md`

**Template:**

```markdown
# Plan: [Story Title]

## Goal
[1-2 câu mô tả outcome cần đạt — tiếng Việt]

## Scope
In scope:
- [item]

Out of scope:
- [item]

## Implementation Tasks

Breakdown từng acceptance criterion:

- [ ] Criterion 1: [tên criterion — tiếng Việt]
  - Approach: [implementation approach]
  - Test: TC-H01
  - Files: [file paths to change]

- [ ] Criterion 2: ...

## Architecture Notes
[Chỉ nếu cần — approach, decisions, patterns to follow]

## Proof Expected
- Unit: [what to test]
- Integration: [if applicable]
- E2E: TC file (Release phase)
```

**Lưu ý:**
- `plan.md` là living doc — update nếu scope thay đổi trong Work phase
- Liên kết mỗi task với TC case ID tương ứng
- Không thêm task không có trong US acceptance criteria

---

### Step 4 — Harness update

```bash
node .claude/harness/harness.js story update \
  --id "US-[id]-[name]" \
  --status in_progress \
  --notes "TC: HAPPY=[N] EDGE=[N] ERROR=[N]"
```

---

### Step 5 — Update indexes

- `docs/features/[group]/index.md`: thêm TC file link + count
- `docs/features/index.md`: update nếu cần

---

### Step 6 — Handoff

**STOP. Không implement. Không commit.**

Output handoff message:

```
PLAN complete
Story:    docs/features/[group]/US-[id]-[name]/US-[id]-[name].md
TC file:  docs/features/[group]/US-[id]-[name]/TC-[id]-[name].md
Plan:     docs/features/[group]/US-[id]-[name]/plan.md
TC count: HAPPY=N, EDGE=N, ERROR=N — all PENDING
⬡ Harness: story in_progress

Next: /work <path/US-*.md>
```

---

## Rules

1. **DoD = tất cả non-BYPASS TC cases PASS** ở Release phase.
2. **Không invent behavior** không có trong US file.
3. **Append-only TC numbering** — không renumber, không xóa cases cũ.
4. **US file phải current trước TC** — US trước, TC sau.
5. **plan.md là living doc** — update nếu scope thay đổi trong Work.
6. **Change requests:** append TC cases mới + BYPASS obsolete cases với note giải thích.
7. **Không auto-commit.**
8. **Không bắt đầu implement** trong phase này — handoff dừng ở Step 6.

---

## Output Language Reference

**Viết bằng tiếng Việt có dấu:**
- Nội dung tự do: goal, scope items, approach, notes, test-result-note, architecture notes, proof expected

**Giữ tiếng Anh (không dịch):**
- YAML keys: `type:`, `test-result:`, `test-result-note:`, `status:`, `feasibility:`, `verdict:`
- Enum values: `DRAFT`, `DONE`, `PENDING`, `PASS`, `FAIL`, `BYPASS`, `in_progress`, `FEASIBLE`, `BLOCKED`
- Section headings: `## HAPPY`, `## EDGE`, `## ERROR`
- Test case ID prefixes: `-H01`, `-E01`, `-R01`
- Stamp headers: `Last run: YYYY-MM-DD`, `Last synced: YYYY-MM-DD`
- File paths, commands, variable names, code identifiers
- Mode labels: `Browser`, `Integration`, `Mixed`
