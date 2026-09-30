# Troubleshoot runtime HTTP failures

> **Use case id:** `troubleshoot-http-matrix`
> **Goal:** Use the failure matrix and escalate packet when stuck.
> **Audiences:** developers
> **Tags:** troubleshooting, http

## Reading path

1. **Migration & Troubleshooting** (developers) → chapters: `4-failure-matrix-runtime-http`, `11-escalate-packet-for-humans-builders`, `13-end-to-end-repair-playbooks`

## From: Migration & Troubleshooting — 4. Failure matrix (runtime HTTP)

Use this as the first lookup when demos break.

### 409 — stale revision / conflict

| Likely cause | Fix |
|---|---|
| Concurrent edit; wrong `expectedRevision` | Re-GET content; merge; retry with current revision |
| Workflow PUT with stale revision | Same — Studio shows stale conflict UI |

```bash
# pattern
curl -s "${H[@]}" "$SERVICE/api/data/content?objectType=work-items&contentType=workflow&id=wi-100"
# note revision → PUT /api/workflow with expectedRevision
```

### 405 — relationship link mutation

| Likely cause | Fix |
|---|---|
| Ad-hoc PUT/DELETE on links | Use `/api/relationships` verify / rebuild / discover |
| Host treating links like ordinary documents | Relationship engine only |

### 503 — durable routes unavailable

| Likely cause | Fix |
|---|---|
| Prod/durable mode without Mongo | Set `MEMORIX_SERVICE_MODE=prod` + `MONGO_URI` |
| Service down | Check `/health`; restart `dev-stack` |
| Port already in use / AirPlay conflict | Avoid **5000/7000**; stay in zone **5100–5119**; see `@x12i/ports-manager` `port-map.json` avoid list (`npx x12i-ports avoid`) |

### Unresolved relationships

| Likely cause | Fix |
|---|---|
| Target subject/content missing | Write targets first; or rebuild definition after targets exist |
| Wrong definition / candidate set | Discover/rebuild for the definition id |
| Expansion shows `targetStatus: "unresolved"` | **Expected** calculated signal — do not invent fake targets |

### Abstract write error

| Likely cause | Fix |
|---|---|
| Treating abstract type as a write collection | Write concrete object types |
| Non-reversible abstract property | Adjust bindings / use concrete path |
| Multi-target ambiguity | Disambiguate concrete type / id |

### Intelligence “did nothing”

| Likely cause | Fix |
|---|---|
| Expecting auto-install | Explicit `/api/metadata/install` or Studio install |
| Insufficient evidence | Gather fixtures; do not force install |
| Wrong org/agent | Fresh `sandbox*` + `opx` |

### Discriminator failures

| Likely cause | Fix |
|---|---|
| Missing `data.analysisType` (etc.) when required | Supply value or profile default |
| Changing immutable discriminator in place | remove old instance + add new |

### Scope / headers

| Symptom | Fix |
|---|---|
| 400 on `agentId` | Use plural `x-memorix-agent-ids` |
| Empty / wrong types | Install pack; fix agent set |
| Wrong tenant data | Fix `x-memorix-org-id` |

### Memory / pipelines

| Symptom | Fix |
|---|---|
| Secret rejected | Pass `credentialRef` only |
| Raw present, no snapshots | Check pipeline runs & artifacts |
| Quarantine growing | Inspect mapping / provider shape |

### Stack / networking

| Symptom | Fix |
|---|---|
| Studio loads, API fails | Service `:5100/health`; proxy target |
| Port in use | Change `MEMORIX_*_PORT` (even=API, odd=UI) |

---

## From: Migration & Troubleshooting — 11. Escalate packet (for humans / builders)

When filing or receiving a failure, require:

| Field | Example |
|---|---|
| Org id | `sandboxab12cd` |
| Agent ids | `["opx"]` |
| Subject / content | `wi-100` / `workflow` |
| Revision observed | `3` |
| Route + status | `PUT /api/workflow` → `409` |
| Run / attempt id | pipeline attempt uuid |
| Artifact ref | failure artifact id |
| Fixture mode | deterministic opx-source: yes/no |
| Screenshot | scope bar + error |

Builders twin turns this into a Studio quick-check list.

---

## From: Migration & Troubleshooting — 13. End-to-end repair playbooks

### Playbook A — Stale workflow edit (409)

1. `GET /api/workflow?id=wi-100` (or data content read).
2. Diff operator intent against `record.data`.
3. `PUT /api/workflow` with `expectedRevision` = current.
4. If 409 again, another writer won — loop once; then escalate with both revisions.

### Playbook B — Missing links after migrate

1. Confirm V2 subjects for endpoints exist (`employee-10`, `wi-100`).
2. Map extracted candidates → `relationshipDefinitionId` values installed in opx metadata.
3. `POST /api/relationships/discover` (bounded) and/or pipeline `relationship-write`.
4. `POST /api/relationships/verify` for the definition.
5. Expand in compose/query — unresolved targets stay visible if still missing.

### Playbook C — Abstract write confusion

1. Confirm the abstract type is virtual (People).
2. Choose concrete `objectType` (`employees` / `contractors`) or use documented reverse-map patch APIs.
3. Never create an abstract collection or abstract `recordId`.

### Playbook D — Intelligence silence

1. Confirm proposal artifact exists (Design / `/api/intelligence/proposals`).
2. Confirm effective metadata hash unchanged after propose (expected).
3. Explicit install with confirm — or reject.
4. Re-check `/api/metadata/effective`.

### Playbook E — 503 on durable routes

1. `GET /health`.
2. Check `MEMORIX_SERVICE_MODE` and `MONGO_URI` for durable/prod.
3. Restart `dev-stack` / service; re-try the same scoped call.

---

## Also see

- **Runtime Data Client** (`02-runtime-data-client`) — Connection, scope, exact reads, writes, compose, abstracts, and client anti-patterns through Memorix Service / OpenAPI.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
