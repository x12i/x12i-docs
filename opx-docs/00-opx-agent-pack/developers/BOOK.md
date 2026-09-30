# Building OpX as a Memorix Agent Pack

**Audience:** Developers packaging and running the first-party OpX acceptance agent.  
**Twin:** [Builders version](../builders/BOOK.md)  
**Scenario:** Fresh `sandbox*` · `agentIds: ["opx"]` · never live customer orgs.  
**Packages:** `@x12i/memorix-opx-pack`, `@x12i/memorix-metadata`, `@x12i/memorix-service`, `@x12i/memorix-memory`.  
**Site:** [https://docs.opx.x12i.com](https://docs.opx.x12i.com) · Memorix platform docs companion.  
**Status:** Present-tense tutorial for the shipped `@x12i/memorix-opx-pack`. Deterministic fixtures only — **no live AI required**.

---

## How to read this tutorial

Work in authoring order: **A vocabulary → B opx-source → C harness → D install → E goldens**.

1. OpX is a **first-party agent pack** — tier-4 vocabulary on Memorix, not a separate engine.
2. Scope with `agentIds: ["opx"]` on a fresh `sandbox*` org.
3. `opx-source` serves fixtures; Memory pulls via `credentialRef` / `connectorRef`.
4. Prefer monorepo `dev-stack` (opx-source **:5102**) for day-to-day work.
5. KnowX (`knowx`) is a **child of `opx`** — install `opx` first, then `knowx`.

Labels: **Stored** metadata/subjects · **Virtual** effective inheritance · **Operational** harness/run ledgers.

---

## The central mental model

```text
Pack (metadata + fixtures)
  → explicit metadata install (packId: "opx")
  → Memory pull from localhost opx-source
  → Pipelines write subjects / materialize links
  → Explore / HTTP asserts composition + relationships
```

```mermaid
flowchart LR
  Pack[memorix-opx-pack] --> Install[metadata install]
  Install --> Source[opx-source]
  Source --> Pull[Memory pull]
  Pull --> Pipes[pipelines]
  Pipes --> Explore[Explore / HTTP]
```

An agent pack answers: *what vocabulary, sources, pipelines, and deterministic samples prove this agent works on Memorix?*

---

## A — Vocabulary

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

## B — opx-source

Local deterministic REST fixture (no internet). Started by harness or `dev-stack`.

```bash
cd memorix-opx-pack
npm run opx-source
# or: node scripts/harness.mjs up
```

Complies via `@x12i/core-service` (zone port, `/health`, `/_live`).

Memory uses `connectorRef: "opx-rest"` with `createOpxRestConnector`.

---

## C — Harness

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

## D — Install and sandbox run

```bash
# Prefer monorepo stack
node scripts/dev-stack.mjs

# Explicit install
POST /api/metadata/install  { "packId": "opx", "confirm": true }
# headers: x-memorix-org-id: sandbox… · x-memorix-agent-ids: opx
```

Checklist:

- [ ] Fresh `sandbox*` org
- [ ] `agentIds: ["opx"]`
- [ ] `packId: "opx"` install with confirm
- [ ] Memory pull from `opx-source` succeeds
- [ ] Explore shows Alex / WI-100 composition as documented

KnowX install order: `opx` then `knowx`.

---

## E — V2 goldens

`examples/v2/` holds golden `memorix-record/2` shapes. Validate before claiming pack acceptance. Do not invent cyber/vendor vocabulary into the permanent OpX narrative.

---

## Checklist

- [ ] Package `@x12i/memorix-opx-pack` builds and tests pass
- [ ] Agent `opx` + child `project-opx`
- [ ] Source `opx-source` healthy on zone port
- [ ] Known pack `packId: "opx"` installable
- [ ] Goldens remain valid

## Related

- Memorix ebook [Agent Packs & OpX](https://docs.memorix.x12i.com) (book 11)
- KnowX docs: [docs.knowx.x12i.com](https://docs.knowx.x12i.com)
