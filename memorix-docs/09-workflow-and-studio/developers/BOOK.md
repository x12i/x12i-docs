# Workflow & Studio — Developers

**Audience:** Integrators calling workflow APIs or embedding Studio-adjacent host clients. 
**Twin:** [Builders version](../builders/BOOK.md) — **primary** Studio operator guide. 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-studio`, `@x12i/memorix-service`, `@x12i/memorix-format`, `@x12i/memorix-data`. 
**Prerequisites:** [Platform overview](../../00-platform-overview/developers/BOOK.md) · [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) · [Data access](../../04-data-access-patterns/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — Studio is a service-only UI; workflow is ordinary sibling content.
2. Work chapters in order. HTTP embedding assumes you already know V2 envelopes and scope headers.
3. Labels used throughout:
 - **Stored** — workflow (and other) subject content behind `/api/workflow` and `/api/data`
 - **Virtual / calculated** — composition, abstract lists, relationship expansion in Explore
 - **Operational** — pipeline runs, memory pulls, ledgers (Operate)
4. Always drill in a fresh `sandbox*` org with `agentIds: ["opx"]`. Never use live/legacy customer orgs as acceptance.
5. For screen-by-screen Studio IA, prefer the **builders twin**. This book owns HTTP contracts and host embedding.

---

## The central mental model

Studio answers:

> **How do humans design metadata, operate runs, and explore subjects — without talking to Mongo or inventing a second UI?**

Workflow answers:

> **What process state sits on this subject as a first-class V2 sibling (`contentType: "workflow"`)?**

| Layer | Question it answers |
|---|---|
| Studio | Which operator surface am I on (Design / Operate / Explore)? |
| Scope bar | Which `orgId` + `agentIds[]` am I acting under? |
| Service | What is the only HTTP boundary Studio (and hosts) may call? |
| Workflow sibling | What assignment / review state lives on this `recordId`? |
| Revision | Which exact edit am I reading or safely replacing? |

```text
Host / Studio
 → only memorix-service (/api + /health)
 → scope headers (org + agentIds)
 → data plane / workflow / metadata / pipelines / …

Subject (e.g. wi-100 or ASSERTION-99)
 ├─ snapshots / raw / knowx / …
 └─ workflow ← ordinary sibling content, not a product database
```

Ops narrative: employee **Alex**, work item **WI-100**, playbook **PB-2**. Fixture source: `memorix-opx-pack` + localhost `opx-source`.

---

## 1. Studio constraint (service-only UI)

`@x12i/memorix-studio` is the **sole Memorix product UI**. It talks **only** to `@x12i/memorix-service` via proxied `/api` and `/health`.

Rules:

1. Do **not** point custom UIs at package internals (`memorix-data`, Mongo drivers, metadata JSON on disk).
2. Do **not** embed Studio as a shell around direct database access.
3. Do **not** invent a parallel “admin console” that mutates domain collections.
4. Host apps that need Memorix capabilities call the **same OpenAPI surface** Studio uses.

### Local run

Prefer the monorepo stack:

```bash
node scripts/dev-stack.mjs
# starts opx-source + service + studio + stack-status; opens /_live tabs
```

Or local pair:

```bash
# terminal 1 — service (default :5100)
cd memorix-service && MEMORIX_SERVICE_MODE=dev npm run dev

# terminal 2 — studio (default :5101, proxies to service)
cd memorix-studio && npm run dev
```

| Surface | Default |
|---|---|
| Studio | http://127.0.0.1:5101 (`MEMORIX_STUDIO_PORT` / `VITE_DEV_PORT`, odd = UI) |
| Service | http://127.0.0.1:5100 (`MEMORIX_SERVICE_PORT`, even = API) |
| Service live view | http://127.0.0.1:5100/_live |
| Stack status | http://127.0.0.1:5103/ |
| Ops-source | http://127.0.0.1:5102/ (`OPX_SOURCE_PORT`) |
| Proxy target | `MEMORIX_SERVICE_PROXY_TARGET` or derived from service port |

Zone map: `@x12i/ports-manager` (Memorix **5100–5119**). HTTP compliance: `@x12i/core-service`. Studio binds an **odd** UI port and proxies API via `MEMORIX_SERVICE_PROXY_TARGET` (or derived service port) — it must not bind an even API port. Open for debug: Studio Explore/Operate, service `/_live` (`:5100/_live`), stack hub (`:5103`). Authoring a worker process: [Building Services — HTTP compliance](../../07-services/developers/BOOK.md#http-process-compliance-local-services).

Acceptance workspace: isolated `sandbox*` + `agentIds: ["opx"]` in the scope bar (builders twin shows the screenshot).

### I/O Matrices (custom metadata kind)

Design → Work → **I/O Matrices** embeds `@x12i/io-matrix-view` for object–property step I/O authoring.

| Concern | Detail |
|---|---|
| Kind id | `x12i.io-matrices` (namespaced custom kind — not a built-in declarative kind) |
| Storage | `pack.kindDeclarations[]` + `pack.extensions["x12i.io-matrices"][]` |
| List | `GET /api/metadata/kinds/x12i.io-matrices` |
| Write path | Studio only: load pack → upsert entry → `POST /api/metadata/validate` → `POST /api/metadata/install` |
| Document | Entry field `document` is a full `@x12i/io-matrix-schema` `IoMatrixDocument`; deep-validate with `parseDocument` before install |
| Built-in view Memorix client | **Do not use** until IOMV-FR-001/002 (`.operational/2026-08-10-io-matrix-integration-FRs.md`); Studio leaves the `memorix` prop unset |

Entry example:

```json
{
  "id": "finding-triage",
  "name": "Finding triage I/O",
  "pipelineId": "opx-analysis",
  "document": { "formatVersion": "1.2.0", "matrix": { "objectTypes": [], "steps": [] } }
}
```

### Why this boundary exists

- One auth / scope / revision model for humans and machines.
- One OpenAPI contract (`GET /api/openapi.json`) for generated clients.
- No accidental Mongo-shaped writes that bypass directory, G4 relationships, or abstract rules.

---

## 2. Design · Operate · Explore (developer map)

Studio IA is three areas. Host UIs that “feel like Memorix” should mirror this split even when they only implement a subset.

```mermaid
flowchart TB
 subgraph Design
 A[Agents] --> T[Types]
 T --> Abs[Abstracts]
 Abs --> Rel[Relationships]
 Rel --> Pipe[Pipelines]
 end
 subgraph Operate
 R[Runs] --> F[Failures]
 F --> Art[Artifacts]
 end
 subgraph Explore
 C[Compose] --> L[Links]
 L --> W[Workflow]
 end
 Design --> Operate --> Explore
```

| Area | Purpose | Typical HTTP families |
|---|---|---|
| **Design** | Declare metadata; review intelligence proposals; install/publish | `/api/metadata/*`, `/api/intelligence/*` |
| **Operate** | Runs, attempts, schedules, failures, artifacts, memory, relationship verify/rebuild | `/api/pipelines/*`, `/api/memory/*`, `/api/relationships/*` |
| **Explore** | Concrete/abstract records, composition, relationships, workflow, analysis, decisions | `/api/data/*`, `/api/workflow` |

Operator UX rule (also for hosts): prefer **lists, forms, status, confirmations**. Raw JSON belongs under expandable technical details — never as the primary operator path.

---

## 3. Scope bar ≡ HTTP headers

Studio’s scope bar is not decoration. It is the same tenant boundary every API call must send.

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

| Rule | Detail |
|---|---|
| Org | Fresh `sandbox*` for acceptance — never live customer orgs |
| Agents | Plural header only; comma-separated when multiple |
| Singular `agentId` | Rejected with **400** |
| Effective metadata | Resolved for the supplied `agentIds[]` after install |

```bash
ORG=sandboxdemo01
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

curl -s "${H[@]}" "$SERVICE/api/metadata/effective" | head
curl -s "${H[@]}" "$SERVICE/health"
```

If Studio “looks empty,” check scope first — then whether the opx pack is installed for that agent set.

---

## 4. Workflow is sibling content

Workflow is **not** a separate product database and not a Mongo collection you invent. It is ordinary `memorix-record/2` content:

```json
{
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 2,
 "objectType": "work-items",
 "contentType": "workflow",
 "dataCategory": "entity",
 "concept": {
 "title": "Workflow for WI-100",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "state": "in-progress",
 "assignedTo": ["opx-reviewers"],
 "steps": [
 { "id": "triage", "status": "done" },
 { "id": "opx-review", "status": "open" }
 ]
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T09:00:00.000Z",
 "modifiedAt": "2026-07-22T11:00:00.000Z"
 }
}
```

Composition with the same `recordId` yields siblings — for example `work-items-snapshots` + `work-items-workflow` — without flattening.

KnowX review pattern (book `12`): content-hosted claims often carry:

- `contentType: "knowx"` — the claim
- `contentType: "workflow"` — assignment / pending-review
- `contentType: "confirmations"` — accept/reject decision

Do **not** stuff review UI state into provenance. Use workflow / confirmations siblings.

---

## 5. Workflow HTTP (`/api/workflow`)

OpenAPI family: **Workflow**. Two operations mirror Studio Explore workflow edit.

### 5.1 Read — `GET /api/workflow`

```http
GET /api/workflow?id=wi-100
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
```

Response shape (conceptual):

```ts
{
 scope: MemorixScope;
 id: string | null;
 contentType: "workflow";
 record: MemorixRecordV2 | null;
 currentRevision: number | null;
 note?: string;
}
```

Notes:

- `contentType` is fixed to `"workflow"`.
- Missing workflow returns a null `record` (and null revision) rather than inventing empty steps.
- You can also read via the data plane (`/api/data/content?objectType=…&contentType=workflow&id=…`). The workflow family exists so operator clients have a stable, narrow contract.

### 5.2 Write — `PUT /api/workflow`

Exact-revision edit (optimistic concurrency):

```http
PUT /api/workflow
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
content-type: application/json
```

```json
{
 "id": "wi-100",
 "expectedRevision": "2",
 "record": {
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 2,
 "objectType": "work-items",
 "contentType": "workflow",
 "dataCategory": "entity",
 "concept": {
 "title": "Workflow for WI-100",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "state": "pending-review",
 "assignedTo": ["opx-reviewers"]
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T09:00:00.000Z",
 "modifiedAt": "2026-07-22T11:00:00.000Z"
 }
 }
}
```

| Field | Role |
|---|---|
| `id` | Subject `recordId` |
| `record` | Full V2 workflow envelope (`contentType` must be `workflow`) |
| `expectedRevision` | Exact revision the client believes is current |
| `currentRevision` (optional) | When set and mismatched, service returns **409** |

Success response (conceptual): `scope`, `id`, `expectedRevision`, `currentRevision`, `status`, `conflict: false`.

Conflict: **409** — re-GET, merge operator intent, retry with the new revision. Studio shows this as a stale-edit conflict (see migration book screenshot `17-stale-conflict`).

### 5.3 Error matrix (workflow-focused)

| Status | Likely meaning | Fix |
|---|---|---|
| 400 | Bad body / validation / singular agent header | Fix envelope + plural `agent-ids` |
| 403 | Forbidden for this scope | Check org / agents / auth |
| 409 | Stale revision / conflict | Re-read; retry exact revision |
| 503 | Service unavailable (often durable mode without Mongo) | Set prod mode + `MONGO_URI`, or use documented dev mode |

Always validate locally when iterating:

```bash
npx memorix-format validate-v2 ./work-items-workflow.json
```

---

## 6. Ops narrative: WI-100 workflow edit

End-to-end acceptance sketch (deterministic fixtures):

```bash
ORG=$(node -e "console.log('sandbox'+Math.random().toString(36).slice(2,10))")
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

# 1) install opx pack (explicit confirm)
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'

# 2) ensure work-item snapshot + workflow exist (pipeline / fixtures)

# 3) read workflow sibling
curl -s "${H[@]}" "$SERVICE/api/workflow?id=wi-100"

# 4) put with exact expectedRevision from step 3
curl -s "${H[@]}" -X PUT "$SERVICE/api/workflow" \
 -H "content-type: application/json" \
 -d @wi-100-workflow-put.json

# 5) compose subject — workflow appears beside snapshots
curl -s "${H[@]}" \
 "$SERVICE/api/data/compose?objectType=work-items&id=wi-100"
```

Assertions:

- [ ] `format === "memorix-record/2"` and `contentType === "workflow"`
- [ ] Stale `expectedRevision` yields 409 (no silent overwrite)
- [ ] Composition lists workflow as a sibling, not nested inside snapshots
- [ ] Org matches `sandbox*`; agents `["opx"]`
- [ ] No direct Mongo mutation

---

## 7. Embedding guidance for host apps

When you build a host that embeds Memorix operator flows (or a thin custom panel beside Studio):

### Do

1. **Generate types** from `GET /api/openapi.json` — do not hand-roll divergent envelopes.
2. **Mirror Studio scope** — same org + `agentIds` headers on every call; surface them in your chrome the way Studio’s scope bar does.
3. **Mirror Studio IA** — Design / Operate / Explore (or a documented subset). Do not mix “edit metadata” and “edit subject workflow” into one undifferentiated screen without labels.
4. **Prefer operator widgets** — tables, forms, status chips, confirm dialogs. Hide raw JSON behind “Technical details.”
5. **Reuse workflow + data + relationships routes** — composition for subject views; `/api/workflow` for review assignment; relationship query for navigation.
6. **Respect revisions** — never “last write wins” without showing conflict.

### Don’t

| Anti-pattern | Why it fails |
|---|---|
| Point UI at Mongo / package internals | Bypasses directory, G4, abstracts, ledgers |
| Primary UI = raw JSON editor | Operators cannot review safely |
| Invent a second workflow store | Diverges from composition / KnowX review |
| Hard-code `fieldstone` / `neo` orgs | Violates isolation hard rules |
| Singular `agentId` header | Rejected |
| Auto-install intelligence proposals from a host button labeled “Apply” without confirm | Violates explicit metadata install |

### Minimal host sketch

```ts
const headers = {
 "x-memorix-org-id": orgId, // sandbox…
 "x-memorix-agent-ids": agentIds.join(","), // ["opx"]
 "content-type": "application/json",
};

async function getWorkflow(id: string) {
 const res = await fetch(`${serviceBase}/api/workflow?id=${encodeURIComponent(id)}`, {
 headers,
 });
 if (!res.ok) throw new Error(`workflowGet ${res.status}`);
 return res.json();
}

async function putWorkflow(body: {
 id: string;
 expectedRevision: string;
 record: MemorixRecordV2;
}) {
 const res = await fetch(`${serviceBase}/api/workflow`, {
 method: "PUT",
 headers,
 body: JSON.stringify(body),
 });
 if (res.status === 409) {
 // surface conflict UI — re-fetch and retry
 }
 if (!res.ok) throw new Error(`workflowPut ${res.status}`);
 return res.json();
}
```

For KnowX human review, sequence:

1. `GET` assertion composition (knowx + workflow + confirmations).
2. Operator decides accept/reject in UI (not by editing provenance JSON).
3. Write confirmations sibling + revision-safe patch on knowx epistemic state (book `12`).
4. Optionally update workflow `state` via `PUT /api/workflow`.

---

## 8. Relation to data plane and OpenAPI

| Need | Prefer |
|---|---|
| Generic content CRUD / list / compose | `/api/data/*` |
| Operator workflow edit | `/api/workflow` |
| Metadata design | `/api/metadata/*` |
| Runs / attempts | `/api/pipelines/*` |
| Contract discovery | `GET /api/openapi.json` |

Workflow writes still obey V2 validation, directory identity, and revision preconditions. The dedicated route does not create a side channel around the data plane — it is a **narrow façade** for a common operator content type.

---

## 9. Decision tree

```text
Am I building operator UX?
├─ Yes → Studio first; or host that calls only memorix-service
└─ No, headless integration
 └─ OpenAPI clients + same scope headers

Do I need process / assignment state on a subject?
├─ Yes → contentType workflow sibling (same recordId)
└─ No → do not invent a parallel “tasks” collection

Is this a KnowX claim review?
├─ Assignment → workflow sibling
└─ Decision → confirmations sibling (+ epistemic patch)

Am I about to show raw JSON as the main screen?
└─ Stop. Forms / status / confirmations first.

Did PUT /api/workflow return 409?
└─ Re-GET currentRevision; merge; retry expectedRevision

Am I tempted to write Mongo directly “just for Studio”?
└─ Stop. Service-only.
```

---

## 10. Anti-patterns

| Anti-pattern | Why it fails | Do this instead |
|---|---|---|
| Second admin UI on Mongo | Divergent truth / skipped contracts | Studio + service OpenAPI |
| Workflow as nested snapshot field | Breaks composition / revisions | Sibling `contentType: "workflow"` |
| Review state inside KnowX provenance | Mixes evidence with process | workflow + confirmations |
| Ignore `expectedRevision` | Silent overwrites | Exact revision + 409 handling |
| Singular agent header | 400 | `x-memorix-agent-ids` |
| Acceptance on live orgs | Contaminates customer data | Fresh `sandbox*` |
| Host bypasses service for “speed” | Breaks hard rule #8 (mutations) | Always `/api/*` |
| Treat Studio screenshots as API | Drift | OpenAPI + this book |

---

## 11. Tiny journey sketch

1. Fresh `sandbox*` + install opx pack with confirm.
2. Open Studio Explore (or host) on `wi-100` — composition shows snapshots + workflow.
3. `GET /api/workflow?id=wi-100` — note `currentRevision`.
4. Operator assigns `opx-reviewers` — `PUT /api/workflow` with exact revision.
5. Stale concurrent edit → 409 → refresh → retry.
6. For KnowX EDGE claims, same pattern on `ASSERTION-99` (content OT) with confirmations sibling (book `12`).

---

## 12. OpenAPI generation workflow

1. Run service locally (`dev-stack` or `memorix-service` alone).
2. Fetch `GET /api/openapi.json`.
3. Generate TypeScript (or other) clients with your org’s generator.
4. Prefer generated `workflowGet` / `workflowPut` operationIds over hand-rolled paths.
5. Regenerate when service OpenAPI changes — do not forever-pin a stale client against Studio.

Smoke after regenerate:

```bash
curl -s "$SERVICE/api/openapi.json" | jq '.paths["/api/workflow"] | keys'
```

Expect `get` and `put`. Treat other workflow-adjacent needs (list by assignee, bulk assign) as **product features on top of** sibling content — not as a reason to invent a second store.

---

## 13. Testing checklist (integrator)

- [ ] Scope headers on every call
- [ ] `GET /api/workflow` null-safe when sibling absent
- [ ] `PUT /api/workflow` 409 path covered in UI/tests
- [ ] Composition still lists workflow separately after edit
- [ ] KnowX review uses workflow + confirmations without provenance mutation
- [ ] Host never opens Mongo connection for domain writes
- [ ] Acceptance org is fresh `sandbox*`
- [ ] Operator primary UI is not a raw JSON blob

---

## 14. Next

| Track | Link |
|---|---|
| Studio screens (primary) | [Builders twin](../builders/BOOK.md) |
| KnowX review siblings | [KnowX developers](../../12-knowx/developers/BOOK.md) |
| Data plane compose / revisions | [Data access](../../04-data-access-patterns/developers/BOOK.md) |
| Metadata install | [Metadata & agents](../../05-metadata-agents-abstracts/developers/BOOK.md) |
| Stale conflicts / migrate | [Migration & troubleshooting](../../13-migration-troubleshooting/developers/BOOK.md) |
| OpX pack harness | [Agent packs & ops](../../11-agent-packs-and-opx/developers/BOOK.md) |

---

*End of Workflow & Studio — Developers.*
