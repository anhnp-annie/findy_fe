---
name: spec
description: >
  Phase 01 — SPEC. Dùng khi bắt đầu feature mới hoặc change request. Define the outcome and unknowns: verify feasibility, viết user story với DoD checklist, capture open questions cho PO. Hard-stop nếu BLOCKED. Trigger: /spec <request hoặc path/US-*.md>
---

## Overview

Phase 01 trong 5-phase harness cycle: **01 SPEC → 02 PLAN → 03 WORK → 04 REVIEW → 05 RELEASE**

**Purpose:** "Define the outcome and unknowns" — trước khi viết một dòng code, xác định rõ feature cần làm gì, tính khả thi, và các câu hỏi cần PO trả lời.

**Hai mode:**

- **New story mode** — Nhận một request mới (Jira link, text mô tả, spec tài liệu) và tạo `US-[id]-[name].md` từ đầu.
- **Refine mode** — Nhận một change request trên story đã có (`US-*.md`), cập nhật file hiện tại theo yêu cầu thay đổi.

**Output:** `docs/features/[group]/US-[id]-[name]/US-[id]-[name].md` với DoD checklist đầy đủ, feasibility verdict, và open questions cho PO.

---

## Flow at a glance

### New story mode

```
0.5  ⬡ Harness: query matrix + intake
 1.  Read & understand request
 2.  Explore current app (browser qua `.claude/bin/pw` — rule browser-testing / docs / source)
 3.  Verify feasibility → BLOCKED = STOP
 4.  Write user story + DoD checklist → ⬡ harness story add
 5.  Capture unknowns → Open questions for PO
 6.  Handoff summary → next: /plan
```

### Refine mode (change request trên US-*.md đã có)

```
0.5  ⬡ Harness: intake --type change_request
 R1. Read updated story + diff against current feasibility block
 R2. Re-verify feasibility
 R3. Update story file in place (acceptance criteria, steps, DoD)
 R4. Re-check split nếu scope thay đổi
 R5. Handoff → /plan (để append TC cases)
```

---

## Steps (detailed)

### Step 0.5 — ⬡ Harness: Classify and register intake

Trước khi làm bất cứ điều gì, classify và register task vào harness:

```bash
node .claude/harness/harness.js query matrix   # check trạng thái story hiện tại
node .claude/harness/harness.js intake \
  --type [new_spec|spec_slice|change_request|new_initiative|maintenance] \
  --summary "<tóm tắt 1 dòng>" \
  --lane [tiny|normal|high_risk]
```

**Lane guide:**
- `tiny` — docs/copy only, không có behavior mới
- `normal` — story-sized behavior với blast radius rõ ràng
- `high_risk` — đụng auth, data model, external systems, multi-domain

**Risk flags** (đếm để xác định lane):
- Auth, Authorization, Data model, Audit/security, External systems, Public contracts, Cross-platform, Existing behavior, Weak proof, Multi-domain
- 0-1 flags → tiny hoặc normal · 2-3 flags → normal với validation mạnh hơn · 4+ flags → high_risk
- Hard gates (luôn high_risk): Auth, Authorization, Data loss/migration, Audit/security, External provider behavior, Removing/weakening validation

> Harness failure không block — tiếp tục nếu lệnh lỗi, ghi chú lại lý do.

---

### Step 1 — Read & understand request

Xử lý input tùy theo dạng:

- **Jira link:** Fetch issue, đọc description, comments, linked tickets
- **Text mô tả:** Parse trực tiếp
- **Spec tài liệu / file path:** Đọc file, extract intent
- **Mockup / Figma:** Mockup vẽ cả màn hình (gồm phần app đã có, đôi khi vẽ khác app thật) — **chỉ phần gắn badge "New" là phạm vi UI cần làm**. Liệt kê các phần có badge New vào story; phần mockup khác app thật thì KHÔNG đổi theo mockup, ghi vào open questions cho PO. Logic chỉ lấy phần PRD nhắc VÀ gắn với UI New đó.

Xác định đầy đủ:
- **Actor:** Ai thực hiện? (merchant, admin, khách hàng, hệ thống?)
- **Goal:** Họ muốn đạt được gì?
- **Main flow:** Các bước chính theo thứ tự
- **Alternate flows:** Đường đi thay thế hợp lệ
- **Edge cases:** Trường hợp biên cần handle
- **Business rules:** Ràng buộc nghiệp vụ, giới hạn, validation

---

### Step 2 — Explore current app

Dùng phương pháp nhẹ nhất đủ để verify feasibility — không over-explore:

1. **Playwright CLI** — nếu app đang chạy và feature có UI, dùng để screenshot UI hiện tại, xác nhận route tồn tại, thấy data thực
2. **Existing docs** — đọc `docs/features/index.md` + group indexes để tìm story liên quan, quyết định đã có
3. **Source code** — chỉ khi cần disambiguate cụ thể (route mapping, DB schema, permission check)

Ghi lại **evidence** cụ thể:
- Screenshot paths (nếu dùng Playwright)
- File paths, function names, route strings
- Schema fields, enum values nếu liên quan

---

### Step 3 — Verify feasibility (hard-stop gate)

Đánh giá toàn bộ evidence để đưa ra verdict:

| Verdict | Nghĩa |
|---|---|
| `FEASIBLE` | Mọi thứ cần đều đã có, thay đổi purely additive |
| `FEASIBLE_WITH_CHANGES` | Thiếu một số pieces cụ thể, list rõ trong `gaps` |
| `BLOCKED` | Fundamental capability missing — STOP |

**Nếu BLOCKED:** Không viết story file. Dừng lại và trả về BLOCKED report theo format:

```
SPEC BLOCKED
Reason: [lý do cụ thể bằng tiếng Việt]
Proof:
  - [file/route/screenshot] — [nó cho thấy gì]
  - [file/route/screenshot] — [nó cho thấy gì]
What would unblock: [thay đổi cụ thể cần có để unblock]
```

---

### Step 4 — Write user story (DoD checklist)

**Path:** `docs/features/[group]/US-[id]-[name]/US-[id]-[name].md`

Tạo folder nếu chưa có. Story file dùng YAML frontmatter + section mở rộng:

```yaml
user_story:
  id: US-[id]-[name]
  group: [group]
  title: "[tiếng Việt — mô tả ngắn gọn feature]"
  goal: "[tiếng Việt — actor muốn đạt được gì và tại sao]"
  actor: "[tiếng Việt — ai thực hiện]"
  status: DRAFT
  acceptance_criteria:
    - "[tiếng Việt — criterion 1: testable, user-facing, specific]"
    - "[tiếng Việt — criterion 2]"
  steps:
    - "[tiếng Việt — bước 1 actor thực hiện]"
    - "[tiếng Việt — bước 2]"
  feasibility:
    verdict: FEASIBLE | FEASIBLE_WITH_CHANGES
    notes: "[tiếng Việt — giải thích verdict]"
    evidence:
      - "[technical reference — file path, route, function name]"
    gaps:
      - "[tiếng Việt — chỉ khi FEASIBLE_WITH_CHANGES: thứ còn thiếu]"
    last_verified: YYYY-MM-DD
  notes: "[tiếng Việt — optional, context bổ sung]"
  open_questions_for_po:
    - question: "[tiếng Việt]"
      why_it_matters: "[tiếng Việt]"
      best_guess: "[tiếng Việt]"
      answered: blocking | non-blocking
```

**DoD checklist (acceptance_criteria) là trái tim của story.** Mỗi criterion phải:
- **Testable** — có thể verify bằng TC case cụ thể
- **User-facing** — mô tả behavior người dùng thấy, không phải implementation detail
- **Specific** — không ambiguous, không "hoạt động tốt"

Ví dụ criterion tốt: "Merchant thấy thông báo lỗi rõ ràng khi nhập giá trị âm vào trường phí vận chuyển"
Ví dụ criterion xấu: "Validate input đúng cách"

**INVEST checklist** — mỗi story phải:
- **I**ndependent — không phụ thuộc story khác để deliver
- **N**egotiable — scope có thể điều chỉnh
- **V**aluable — deliver end-to-end value (không split FE/BE)
- **E**stimable — có thể ước lượng effort
- **S**mall — hoàn thành trong 1 sprint
- **T**estable — có thể viết TC case cho mọi criterion

**Khi nào split story?** Chỉ khi story vi phạm INVEST — quá lớn (Small), hoặc không deliver value độc lập. KHÔNG split theo FE/BE layers.

⬡ **Harness — Register story (chỉ new story mode):**

```bash
node .claude/harness/harness.js story add \
  --id "US-[id]-[name]" \
  --title "[story title]" \
  --lane [tiny|normal|high_risk]
```

(Change request/refine mode: bỏ qua nếu story đã có trong DB)

**Update indexes:**
- `docs/features/[group]/index.md` — thêm entry cho story mới
- `docs/features/index.md` — cập nhật nếu group mới

---

### Step 5 — Open questions for PO

Section `## Open questions for PO` ở cuối mỗi story file là **bắt buộc**, kể cả khi không có câu hỏi.

Format mỗi câu hỏi:

```
1. **(blocking/non-blocking) [câu hỏi tiếng Việt — cụ thể, actionable]**
   Why it matters: [lý do tại sao câu trả lời ảnh hưởng đến implementation — tiếng Việt]
   Best guess: [đoán tốt nhất nếu không có thông tin — tiếng Việt]
```

**Phân loại:**
- `blocking` — phải có câu trả lời trước khi viết TC case hoặc code
- `non-blocking` — có thể tiến hành với best guess, cập nhật sau

**Nếu không có câu hỏi nào:**
```
## Open questions for PO

None — ready for /plan
```

**Chỉ capture business-logic questions** — không hỏi về implementation, architecture, hay tech stack. Human (PO) owns the answer loop.

---

### Step 6 — Handoff

**STOP. Không tiếp tục sang /plan. Chờ human review.**

In ra handoff summary:

```
SPEC complete
Story: docs/features/[group]/US-[id]-[name]/US-[id]-[name].md
Feasibility: FEASIBLE | FEASIBLE_WITH_CHANGES
  Gaps: [list gaps nếu có, "none" nếu FEASIBLE]
Open questions: N blocking, N non-blocking
⬡ Harness intake id: [N] — lưu lại để dùng khi trace ở /release

Next: Chờ PO trả lời open questions → edit story file → /plan <path/US-*.md>
```

---

## Rules

1. **Feasibility là hard-stop gate.** BLOCKED = không write file, return BLOCKED report với proof cụ thể.
2. **Không split theo FE/BE layers.** Mỗi story phải deliver end-to-end user value độc lập.
3. **Open questions section là bắt buộc.** Dù chỉ là "None — ready for /plan", section phải có mặt trong mọi story file.
4. **Change requests dùng refine mode.** Update story file in place, không tạo story mới trùng lặp.
5. **Không auto-commit.** User kiểm soát khi nào commit.
6. **Human review bắt buộc sau phase này.** Stop and wait — không tự động chuyển sang /plan.
7. **Harness commands chạy trước và sau.** Step 0.5 (intake) không thể bỏ qua. Harness failure không block nhưng phải ghi chú.
8. **Evidence phải cụ thể.** Không viết "kiểm tra source code" — ghi rõ file path, route, function name.
9. **Acceptance criteria phải testable.** Mỗi criterion phải có thể map 1-1 với TC case trong Phase 02.
10. **Output language enforcement:** Nội dung tự do = tiếng Việt có dấu. YAML keys, enum values, file paths, slash commands, dates YYYY-MM-DD = giữ tiếng Anh tuyệt đối.
11. **Mockup: chỉ làm phần có badge "New".** Phần khác của mockup không đưa vào AC. Ý thay đổi ngoài phạm vi đó (kể cả user gợi ý giữa chừng) → nhắc là ngoài badge New/PRD và hỏi lại trước khi thêm. Lỗi có sẵn phát hiện khi làm story → ghi `harness backlog`, không tự sửa trong story.
