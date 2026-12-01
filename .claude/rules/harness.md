# Harness Operating Rules

This project uses the Harness framework — durable state for agent-human development.

## Đọc trước khi làm bất kỳ task nào

1. .claude/harness/docs/HARNESS.md — operating model, task loop, done definition
2. .claude/harness/docs/FEATURE_INTAKE.md — intake types, lanes, risk checklist
3. .claude/harness/docs/CONTEXT_RULES.md — what to read per phase and lane

```bash
node .claude/harness/harness.js query matrix   # check story proof status
```

## Operational Tool

```bash
node .claude/harness/harness.js init                                     # initialize harness.db
node .claude/harness/harness.js query matrix                             # story proof status
node .claude/harness/harness.js query stats                              # summary counts
node .claude/harness/harness.js query backlog [--open|--closed]          # backlog items
node .claude/harness/harness.js query friction                           # recent friction
node .claude/harness/harness.js query intakes                            # intake records
node .claude/harness/harness.js query traces                             # trace records
node .claude/harness/harness.js query decisions                          # decision records

node .claude/harness/harness.js intake --type <t> --summary <s> --lane <l>
node .claude/harness/harness.js story add --id <id> --title <t> --lane <l>
node .claude/harness/harness.js story update --id <id> --status <s> [--unit 1] [--integration 1] [--e2e 1]
node .claude/harness/harness.js decision add --id <id> --title <t> --status accepted --doc <path>
node .claude/harness/harness.js backlog add --title <t> --pain <p>
node .claude/harness/harness.js trace --summary <s> --outcome <o> --story <id> --agent claude ...
node .claude/harness/harness.js score-trace [--id N]
```

**Intake types:** new_spec · spec_slice · change_request · new_initiative · maintenance · harness_improvement

**Lanes:** tiny · normal · high_risk

**Outcomes:** completed · blocked · partial · failed

**Story statuses:** planned · in_progress · implemented · changed · retired

## Phase → Harness Mapping

| Phase | Command | When |
|-------|---------|------|
| 01 Spec | intake + story add | Trước khi explore, sau khi write story |
| 02 Plan | story update in_progress | Sau khi write TC file |
| 03 Work | story update --unit 1 / --integration 1 | Sau khi TDD pass |
| 04 Review | decision add (nếu arch choice) | Khi có architectural decision |
| 05 Release | story update implemented + trace + score-trace | Sau khi flip story status |

## Source Hierarchy

```
User prompt / spec
  → docs/product/*                    (current product contract)
  → docs/stories/*                    (story packets + evidence)
  → node .claude/harness/harness.js query matrix  (behavior-to-proof status)
  → docs/decisions/*                  (why contracts changed)
```

## Done Definition (Harness)

Story là DONE khi:
- Release phase pass tất cả non-BYPASS TC cases
- harness.db: story.status = implemented, e2e_proof = 1
- Trace đã record với outcome = completed
- score-trace ≥ 2/3

## Friction Capture

Khi gặp pain points trong bất kỳ phase nào:
```bash
node .claude/harness/harness.js backlog add --title "<tên ngắn>" --pain "<mô tả cụ thể>"
```

```bash
node .claude/harness/harness.js query friction   # xem pattern friction
```

> harness.db là gitignored. Schema ở .claude/harness/schema/001-init.sql.
