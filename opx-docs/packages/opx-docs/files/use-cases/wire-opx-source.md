# Wire opx-source

> **Use case id:** `wire-opx-source`
> **Goal:** Serve fixtures on the zone port and pull via Memory with credentialRef / connectorRef.
> **Audiences:** developers
> **Tags:** opx, source, memory

## Reading path

1. **OpX Agent Pack** (developers) → chapters: `b-opx-source`, `a-vocabulary`, `c-harness`

## From: OpX Agent Pack — B — opx-source

Local deterministic REST fixture (no internet). Started by harness or `dev-stack`.

```bash
cd memorix-opx-pack
npm run opx-source
# or: node scripts/harness.mjs up
```

Complies via `@x12i/core-service` (zone port, `/health`, `/_live`).

Memory uses `connectorRef: "opx-rest"` with `createOpxRestConnector`.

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

## From: OpX Agent Pack — C — Harness

```bash
cd memorix-opx-pack
node scripts/harness.mjs up       # start opx-source
node scripts/harness.mjs accept   # acceptance against isolated org
node scripts/harness.mjs reset
node scripts/harness.mjs down
```

Bins: `memorix-opx-source` · `memorix-opx-harness`.

Scope constant: `{ orgId: "fieldstone", agentIds: ["opx"] }` — use **fresh sandbox\*** orgs for live gates; never point acceptance at live customer orgs.

---

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
