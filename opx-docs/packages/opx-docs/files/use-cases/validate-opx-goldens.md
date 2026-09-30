# Validate OpX V2 goldens

> **Use case id:** `validate-opx-goldens`
> **Goal:** Keep examples/v2 memorix-record/2 shapes valid before claiming pack acceptance.
> **Audiences:** developers
> **Tags:** opx, format, goldens

## Reading path

1. **OpX Agent Pack** (developers) → chapters: `e-v2-goldens`, `a-vocabulary`

## From: OpX Agent Pack — E — V2 goldens

`examples/v2/` holds golden `memorix-record/2` shapes. Validate before claiming pack acceptance. Do not invent cyber/vendor vocabulary into the permanent OpX narrative.

---

## From: OpX Agent Pack — A — Vocabulary

### A.1 Agents

| Id | Role |
|---|---|
| `opx` | Root acceptance agent (employees, contractors, work-items, playbooks, activity-events) |
| `project-opx` | Child inheritance smoke agent |

### A.2 Object types

`employees` · `contractors` · `work-items` · `playbooks` · `activity-events`

### A.3 Abstracts

`People` · `WorkItems` · `Playbooks` · `ActivityEvents`

### A.4 Source identity

| Field | Value |
|---|---|
| Source id | `opx-source` |
| Credential | `opx-source-local` |
| Connector | `opx-rest` |
| Env | `OPX_SOURCE_URL` / `OPX_SOURCE_PORT` (default **5102**) |

### A.5 Pack layout

```text
memorix-opx-pack/
  metadata/
    agents/opx.json
    agents/project-opx.json
    …
  fixtures/opx-source-data.json
  opx-source/server.mjs
  scripts/harness.mjs
  examples/v2/
```

---

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
