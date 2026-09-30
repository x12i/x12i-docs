# Building KnowX as a Native Memorix Content Type

> Final product tutorial (same content as [ebooks/memorix/12-knowx-end-to-end-tutorial.md](../ebooks/memorix/12-knowx-end-to-end-tutorial.md)).


**Audience:** Engineers implementing knowledge-graph claims as a native Memorix content type on frozen `memorix-record/2`. 
**Series:** [Memorix product ebooks](../ebooks/memorix/README.md) · book `12` (standalone copy) 
**Scenario:** Permanent non-cyber `opx` journey extended with KnowX. Acceptance uses a fresh `sandbox*` organization with `agentIds: ["opx"]`. 
**Packages:** `@x12i/memorix-service`, `@x12i/memorix-pipeline` (`./v2`), `@x12i/memorix-opx-pack` (parent patterns), `@x12i/memorix-relationships`, `@x12i/memorix-format`. 
**Prerequisite mental model:** [Memorix Format for Dummies](./memorix-format-for-dummies.md) · also [07 — Services](../ebooks/memorix/07-services.md), [08 — Pipelines](../ebooks/memorix/08-pipelines.md). 
**Status:** Present-tense product tutorial. Deterministic fixtures only — **no live AI required**.

---

## How to read this tutorial

1. KnowX is a **content type** (`knowx`), not a siloed graph database.
2. There is **one** abstract projection name — `KnowXEntity` — and **no** separate Node/Edge abstract or object types.
3. `data.kind` is `"NODE"` or `"EDGE"` inside the same `knowx` payload.
4. `refs` carry **domain semantics** (what the claim means). Navigation still materializes four-field Memorix links.
5. **Provenance is mandatory.** Every KnowX payload includes sources with `docHash` + `SourceSpan`.
6. **`epistemicState` ≠ confidence.** Lifecycle state and numeric confidence are separate fields.
7. Writes use the data plane only — no direct Mongo mutation, no `associated*` storage, no abstract collections.

Labels: **Stored** subject content · **Virtual** composition / abstract projection · **Operational** run ledgers.

---

## 1. Core architecture

Three rules:

1. **Business subjects wear KnowX as a facet.** 
 An employee, work item, or procedure becomes graph-visible by adding `contentType: "knowx"` on the **same** `recordId`.

2. **Claims are first-class subjects.** 
 An assertion between subjects gets its **own** `recordId` and object type (e.g. `assertions`) that also uses `contentType: "knowx"` with `data.kind: "EDGE"`.

3. **Traversal is lightweight.** 
 Heavy KnowX JSON is for audit. Fast graph UI reads materialized four-field relationship links — never copied payloads.

```text
Business subject (recordId)
 ├─ snapshots / raw / workflow / … ← ordinary Memorix content
 └─ knowx ← NODE facet (epistemic + provenance)

Assertion subject (its own recordId)
 ├─ knowx ← EDGE kind + domain refs + evidence
 ├─ workflow ← human review assignment (sibling)
 └─ confirmations ← accept/reject decisions (sibling)

Accepted EDGE knowx
 └─ materialize → 4-field RelationshipLink (navigation only)
```

Same `recordId` ⇒ composition. Different `recordId` values ⇒ relationships. KnowX does not invent a parallel identity system.

### One KnowXEntity (not Node/Edge types)

| Layer | Name | Stored? |
|---|---|---|
| Content type | `knowx` | Yes |
| Payload discriminator | `data.kind`: `NODE` \| `EDGE` | Inside `.data` |
| Abstract projection | `KnowXEntity` | Virtual only |
| Forbidden | `KnowXNode` / `KnowXEdge` types or collections | — |

`KnowXEntity` bindings union concrete object types that may carry `knowx` (`employees`, `work-items`, `assertions`, …). Callers read the abstract; writers always target concrete object types.

---

## 2. Mandatory provenance and SourceSpan

Every KnowX `.data` includes:

```ts
type SourceSpan =
 | { jsonPath: string }
 | { lineStart: number; lineEnd: number }
 | { byteStart: number; byteEnd: number };

type KnowxProvenance = {
 sourceClass: "measured" | "inferred" | "asserted" | "imported";
 sources: Array<{
 docId: string;
 docType: string;
 docHash: string; // sha-256 hex of exact source bytes/JSON
 span: SourceSpan;
 retrievedAt: string; // ISO-8601
 }>;
 extraction: {
 method: string; // e.g. "deterministic_fixture", "api_fetch"
 extractorId: string;
 confidence: number; // 0..1 extraction confidence — NOT epistemic state
 };
};
```

Rules:

- `docHash` hashes the **exact** source document bytes (or canonical JSON) that Memory landed — never a mutated copy.
- `span` points at the region that justified this claim.
- Missing provenance ⇒ reject the write in product validation / pipeline `validate` step.

---

## 3. Epistemic state vs confidence

| Field | Meaning | Example values |
|---|---|---|
| `epistemic.state` | Lifecycle / review state of the claim | `gap`, `hypothesis`, `fact`, `disputed`, `retracted` |
| `epistemic.confirmation` | How the state was affirmed | `pending`, `auto`, `human` |
| `epistemic.confidenceScore` | Belief strength **within** a state | `0.0`–`1.0` |
| `provenance.extraction.confidence` | Extractor self-score at creation time | `0.0`–`1.0` |

Do not collapse these. A claim can be `hypothesis` with confidence `0.92`, or `fact` with confidence `0.55` after reluctant human acceptance.

```json
"epistemic": {
 "state": "hypothesis",
 "confirmation": "pending",
 "confidenceScore": 0.85,
 "lastTransition": {
 "from": "gap",
 "to": "hypothesis",
 "reason": "deterministic extraction from fixture log",
 "triggeredBy": "pipeline",
 "at": "2026-07-22T10:05:00.000Z"
 }
}
```

Materialization policy (ops default): materialize navigation links only when `epistemic.state === "fact"` (optionally also require `confirmation` in `{auto,human}`).

---

## 4. Modeling NODE facets (business subjects)

Example: work-item `wi-100` already has snapshots from the opx pack. Add a KnowX NODE facet on the same subject.

```json
{
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 1,
 "objectType": "work-items",
 "contentType": "knowx",
 "dataCategory": "entity",
 "concept": {
 "title": "KnowX facet for wi-100",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "kind": "NODE",
 "label": "Prepare quarterly operations review",
 "refs": {
 "subjectOf": "wi-100"
 },
 "provenance": {
 "sourceClass": "measured",
 "sources": [
 {
 "docId": "opx-source:work-items:wi-100",
 "docType": "api_response",
 "docHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
 "span": { "jsonPath": "$.title" },
 "retrievedAt": "2026-07-22T09:00:00.000Z"
 }
 ],
 "extraction": {
 "method": "deterministic_fixture",
 "extractorId": "knowx-opx-fixture-v1",
 "confidence": 1.0
 }
 },
 "epistemic": {
 "state": "fact",
 "confirmation": "auto",
 "confidenceScore": 1.0,
 "lastTransition": {
 "from": "hypothesis",
 "to": "fact",
 "reason": "measured source accepted",
 "triggeredBy": "system",
 "at": "2026-07-22T09:00:01.000Z"
 }
 }
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T09:00:01.000Z",
 "modifiedAt": "2026-07-22T09:00:01.000Z"
 }
}
```

### Domain `refs` on NODE

Even for NODE facets, `refs` express domain semantics (self subject, related catalog ids, external corpus handles). They are not a substitute for the relationship store, but they are first-class claim structure for audit and review UIs.

### Composition read

Requesting `wi-100` composition yields:

- `work-items-snapshots` — operational fields
- `work-items-knowx` — epistemic facet

Siblings stay explicit; nothing flattens KnowX into the snapshot.

**Category note:** route KnowX with the subject’s concrete object-type category (here `entity` for `work-items`). KnowX semantics live in `.data`; directory reservation stays consistent with the subject.

---

## 5. Modeling EDGE assertions (claims)

An edge such as *employee-10 is assigned to wi-100* is not an employee and not a work item. It is a claim with its own `recordId`.

Dedicated object type: `assertions` (category typically `knowledge` or `entity` per pack — pick one and keep it stable).

```json
{
 "format": "memorix-record/2",
 "recordId": "ASSERTION-99",
 "revision": 1,
 "objectType": "assertions",
 "contentType": "knowx",
 "dataCategory": "knowledge",
 "concept": {
 "title": "employee-10 assigned to wi-100",
 "identifiers": {
 "primary": {
 "kind": "assertionId",
 "value": "ASSERTION-99",
 "issuer": "knowx-pipeline"
 }
 }
 },
 "data": {
 "kind": "EDGE",
 "label": "assigned-to",
 "refs": {
 "from": "employee-10",
 "to": "wi-100",
 "relationshipDefinitionId": "assigned-to",
 "role": "assignee"
 },
 "provenance": {
 "sourceClass": "inferred",
 "sources": [
 {
 "docId": "fixture:activity-log-001",
 "docType": "system_event",
 "docHash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2",
 "span": { "lineStart": 12, "lineEnd": 12 },
 "retrievedAt": "2026-07-22T10:00:00.000Z"
 }
 ],
 "extraction": {
 "method": "deterministic_fixture",
 "extractorId": "knowx-opx-fixture-v1",
 "confidence": 0.85
 }
 },
 "epistemic": {
 "state": "hypothesis",
 "confirmation": "pending",
 "confidenceScore": 0.85,
 "lastTransition": {
 "from": "gap",
 "to": "hypothesis",
 "reason": "fixture extraction",
 "triggeredBy": "pipeline",
 "at": "2026-07-22T10:05:00.000Z"
 }
 }
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-07-22T10:05:00.000Z",
 "modifiedAt": "2026-07-22T10:05:00.000Z"
 }
}
```

### `refs` as domain semantics

| Ref key | Role |
|---|---|
| `from` / `to` | Endpoint subjects of the claim |
| `relationshipDefinitionId` | Which Memorix relationship definition this claim intends to materialize |
| `role` / custom keys | Domain-specific claim structure |

These refs describe **what the claim means**. Graph navigation still requires materialization (section 7). Do not walk `refs` as a substitute for `/api/relationships/query`.

### Reification

Because `ASSERTION-99` is a subject, another EDGE can set `refs.from: "ASSERTION-99"`. Claims about claims stay ordinary Memorix subjects.

---

## 6. Human review via siblings

Do not stuff review UI state into provenance. Use composition siblings on the assertion `recordId`.

### Workflow sibling

```json
{
 "format": "memorix-record/2",
 "recordId": "ASSERTION-99",
 "revision": 1,
 "objectType": "assertions",
 "contentType": "workflow",
 "dataCategory": "knowledge",
 "concept": {
 "title": "Review workflow for ASSERTION-99",
 "identifiers": {
 "primary": { "kind": "assertionId", "value": "ASSERTION-99", "issuer": "knowx-pipeline" }
 }
 },
 "data": {
 "state": "pending-review",
 "assignedTo": ["opx-reviewers"]
 }
}
```

Use `PUT /api/workflow` with `objectType=assertions` and exact `expectedRevision` (book `09`).

### Confirmations sibling

```json
{
 "format": "memorix-record/2",
 "recordId": "ASSERTION-99",
 "revision": 1,
 "objectType": "assertions",
 "contentType": "confirmations",
 "dataCategory": "knowledge",
 "concept": {
 "title": "Confirmation for ASSERTION-99",
 "identifiers": {
 "primary": { "kind": "assertionId", "value": "ASSERTION-99", "issuer": "knowx-pipeline" }
 }
 },
 "data": {
 "confirmationType": "human-review",
 "decision": "accept",
 "confirmedBy": "opx-user-1",
 "note": "Matches work-item assignee in snapshots"
 }
}
```

After accept, pipeline issues a **revision-safe** patch on `assertions-knowx`: `epistemic.state: "fact"`, `confirmation: "human"`.

---

## 7. Materialize lightweight Memorix links from refs

When an EDGE reaches an accepted epistemic state, materialize a standard link:

```json
{
 "relationshipId": "…deterministic id…",
 "relationshipDefinitionId": "assigned-to",
 "fromRecordId": "employee-10",
 "toRecordId": "wi-100"
}
```

| Consumer | Reads | Purpose |
|---|---|---|
| Graph UI | Four-field links | Fast traversal |
| Graph UI (labels) | Expand current snapshots | Titles / properties |
| “Show evidence” | `ASSERTION-99` knowx (+ confirmations) | `docHash`, spans, epistemic history |

Rules:

- Links **never** copy names, titles, or target payloads.
- Updating `employee-10` or `wi-100` changes expansion without rewriting the link.
- Assertion provenance stays on the assertion — **not** on the link.
- Materialization is a pipeline / relationship-engine concern; the run ledger records which run produced which links.
- Idempotent by deterministic `relationshipId` (Relationship materialization contract).

Pipeline sketch:

```json
{
 "pipelineId": "knowx-materialize-accepted",
 "version": "1",
 "steps": [
 {
 "stepId": "load-accepted",
 "stepKind": "compose",
 "portConfig": { "objectType": "assertions", "contentType": "knowx", "filter": { "epistemic.state": "fact" } },
 "outputKey": "edges"
 },
 {
 "stepId": "write-links",
 "stepKind": "relationship-write",
 "dependsOn": ["load-accepted"],
 "inputs": [{ "fromStep": "load-accepted", "key": "edges" }],
 "idempotencyKeyExpr": "$.candidate.relationshipId",
 "portConfig": { "fromRefs": true }
 },
 {
 "stepId": "verify",
 "stepKind": "verify",
 "dependsOn": ["write-links"],
 "portConfig": { "definitionId": "assigned-to" }
 }
 ]
}
```

HTTP alternative after writes: `POST /api/relationships/discover` with the definition id (bounded discovery), then verify.

---

## 8. Metadata checklist (install on ops parent)

Add to a child pack or extend ops:

1. Content type `knowx` (custom `.data` schema; provenance required).
2. Object type `assertions` with content types `knowx`, `workflow`, `confirmations`.
3. Optional discriminator on confirmations: `data.confirmationType`.
4. Relationship definitions for navigable labels (`assigned-to`, …).
5. Abstract type `KnowXEntity` with bindings to concrete types that may carry `knowx` — **no** `KnowXNode` / `KnowXEdge`.
6. Policy: materialize only when `epistemic.state === "fact"`.
7. Pipeline definitions for extract → write facets → review → materialize (deterministic extractor service).

Writers use normal preconditions (`absent` / exact revision). KnowX never bypasses the data plane.

---

## 9. End-to-end ingestion flow

```text
1. Pull & land raw memory-pull → persist-raw (docHash recorded)
2. Extract (deterministic) analyze / enrich service — no live AI
3. Write NODE facets write-record contentType=knowx (same recordIds)
4. Write EDGE assertions write-record on assertions-knowx (hypothesis)
5. Open review workflow sibling
6. Human accept confirmations sibling + patch epistemic.state=fact
7. Materialize links relationship-write from refs
8. Read compose + relationships query + KnowXEntity abstract
```

Operational evidence for the run lives on the pipeline ledger (`p8_pipeline_*`), not inside subject snapshots.

---

## 10. Full runnable fixture (no live AI)

This fixture is enough to accept KnowX on an isolated org without model credentials.

### 10.1 Scope

```text
orgId: sandboxknowx1 # example; generate via isolation helpers
agentIds: ["opx"]
```

### 10.2 Source document (land as raw)

`fixtures/knowx-activity-log.jsonl` (exact bytes hashed → `docHash`):

```text
{"line":12,"actorId":"employee-10","workItemId":"wi-100","verb":"assigned"}
```

Memory lands an ordinary raw record for object type `source-documents` (or reuse `activity-events` raw). Pipeline computes:

```text
docHash = sha256(exact file bytes)
```

### 10.3 Deterministic extractor service

`ServiceRef`:

```json
{
 "serviceId": "knowx-opx-fixture-v1",
 "kind": "analyzer",
 "capabilities": ["analyze"],
 "options": { "mode": "deterministic", "fixture": true }
}
```

Behavior:

1. Read raw DataRef.
2. Parse line 12.
3. Emit NODE drafts for `employee-10` / `wi-100` if missing facets.
4. Emit EDGE draft `ASSERTION-99` with mandatory provenance (`span.lineStart/lineEnd`, `docHash`, extraction confidence `0.85`).
5. Never call an external model.

### 10.4 Pipeline definition

```json
{
 "pipelineId": "knowx-opx-e2e",
 "version": "1",
 "services": [
 { "serviceId": "knowx-opx-fixture-v1", "kind": "analyzer", "capabilities": ["analyze"] }
 ],
 "steps": [
 {
 "stepId": "pull",
 "stepKind": "memory-pull",
 "serviceId": "opx-source",
 "outputKey": "pages"
 },
 {
 "stepId": "land-raw",
 "stepKind": "persist-raw",
 "dependsOn": ["pull"],
 "inputs": [{ "fromStep": "pull", "key": "pages" }],
 "idempotencyKeyExpr": "$.item.recordId",
 "outputKey": "raw"
 },
 {
 "stepId": "extract",
 "stepKind": "analyze",
 "serviceId": "knowx-opx-fixture-v1",
 "dependsOn": ["land-raw"],
 "inputs": [{ "fromStep": "land-raw", "key": "raw" }],
 "outputKey": "knowxDrafts"
 },
 {
 "stepId": "write-knowx",
 "stepKind": "write-record",
 "dependsOn": ["extract"],
 "inputs": [{ "fromStep": "extract", "key": "knowxDrafts" }],
 "idempotencyKeyExpr": "$.record.recordId",
 "portConfig": { "contentType": "knowx" },
 "outputKey": "knowxWrites"
 }
 ]
}
```

### 10.5 Acceptance script (outline)

```bash
# 1) isolation org
ORG=$(node -e "console.log('sandbox'+Math.random().toString(36).slice(2,10))")
H=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: opx")

# 2) install ops (+ knowx child pack) with confirm
curl -s "${H[@]}" -X POST "$SERVICE/api/metadata/install" \
 -H "content-type: application/json" \
 -d '{"packId":"opx","confirm":true}'

# 3) start deterministic pipeline
curl -s "${H[@]}" -X POST "$SERVICE/api/pipelines/start" \
 -H "content-type: application/json" \
 -d '{"pipelineId":"knowx-opx-e2e","trigger":"on-demand"}'

# 4) assert NODE facet
curl -s "${H[@]}" \
 "$SERVICE/api/data/content?objectType=work-items&contentType=knowx&id=wi-100"

# 5) assert EDGE hypothesis
curl -s "${H[@]}" \
 "$SERVICE/api/data/content?objectType=assertions&contentType=knowx&id=ASSERTION-99"

# 6) human accept via confirmations + workflow APIs / data writes (exact revision)

# 7) materialize + verify
curl -s "${H[@]}" -X POST "$SERVICE/api/relationships/discover" \
 -H "content-type: application/json" \
 -d '{"definitionId":"assigned-to"}'
curl -s "${H[@]}" -X POST "$SERVICE/api/relationships/verify" \
 -H "content-type: application/json" \
 -d '{"definitionId":"assigned-to"}'

# 8) abstract projection (virtual)
curl -s "${H[@]}" \
 "$SERVICE/api/data/abstract?abstractType=KnowXEntity&id=ASSERTION-99"
```

### 10.6 Assertions the harness must pass

- [ ] `format === "memorix-record/2"` on all KnowX rows
- [ ] Provenance present with `docHash` + `SourceSpan`
- [ ] `epistemic.state` and `provenance.extraction.confidence` both present and distinct
- [ ] No `associated*` keys on any content root
- [ ] Link has exactly four fields; expansion shows employee/work-item titles from snapshots
- [ ] `KnowXEntity` read works; writing to `KnowXEntity` as objectType fails
- [ ] Re-run pipeline does not duplicate EDGE (`idempotencyKeyExpr`)
- [ ] No live AI credentials required
- [ ] Org matches `sandbox*`; agents `["opx"]`

---

## 11. How KnowX maps onto Memorix primitives

| KnowX idea | Memorix primitive | Stored? |
|---|---|---|
| Node facet | `contentType: "knowx"` + `data.kind: "NODE"` | Yes |
| Edge / claim | `objectType: "assertions"` + `knowx` + `EDGE` | Yes |
| Domain meaning | `data.refs` | Yes (on claim) |
| Review assignment | `workflow` sibling | Yes |
| Human accept/reject | `confirmations` sibling | Yes |
| Visual edge | Four-field relationship link | Yes |
| Unified subject view | compose API | Virtual |
| Graph neighborhood | relationship query + expand | Virtual |
| `KnowXEntity` | Abstract type + bindings | Virtual |
| Extraction run history | Pipeline ledger | Operational |
| Raw source document | `*-raw` | Yes |

---

## 12. Decision tree

```text
Is this evidence about an existing business subject?
├─ Yes → same recordId, contentType knowx, data.kind NODE
└─ No, it is a claim between subjects
 └─ new assertions recordId, contentType knowx, data.kind EDGE

Do refs describe domain meaning?
└─ Yes — keep them on knowx.data; still materialize links for navigation

Do I need fast graph UI traversal?
└─ Materialize four-field RelationshipLink (do not walk heavy knowx)

Is a human reviewing a hypothesis?
├─ Assignment → workflow sibling
└─ Decision → confirmations sibling
 └─ then revision-safe patch on knowx epistemic.state

Am I tempted to copy a display name onto the link?
└─ Stop. Expand current snapshots instead.

Am I about to create KnowXNode / KnowXEdge types?
└─ Stop. Use KnowXEntity + data.kind only.
```

---

## 13. Anti-patterns

| Anti-pattern | Why it fails | Do this instead |
|---|---|---|
| Separate graph-node table duplicating employees | Diverges from business truth | `knowx` sibling on the employee |
| Separate Node/Edge content or abstract types | Splits one model | One `knowx` + `data.kind` + `KnowXEntity` |
| Put review UI state inside provenance | Mixes process with evidence | `workflow` / `confirmations` siblings |
| Store full documents on the relationship link | Copied payloads / staleness | Four fields only; fetch assertion for evidence |
| Use abstract `KnowXEntity` as a write collection | Abstracts are not records | Write concrete object types |
| Treat extraction confidence as epistemic state | Wrong lifecycle | Separate `epistemic.state` vs confidence fields |
| Skip `docHash` / span | Unauditable claims | Mandatory provenance |
| Auto-promote raw → knowx inside Memory pull | Memory must not invent derived content | Explicit pipeline after raw land |
| Treat `refs` as authoritative navigation | Skips relationship store contracts | Materialize links for traversal |
| Live AI required for acceptance | Blocks air-gapped gates | Deterministic fixture extractor |
| Acceptance org `fieldstone` / `neo` | Violates isolation | Fresh `sandbox*` |

---

## 14. Tiny journey sketch

1. Land fixture log as raw; record `docHash`.
2. Upsert NODE knowx on `employee-10` and `wi-100` with spans.
3. Create `ASSERTION-99` EDGE knowx (`hypothesis`) with domain `refs`.
4. Open review via `assertions-workflow`.
5. Human accepts → `assertions-confirmations` + patch EDGE to `fact`.
6. Materialize `{ assigned-to, employee-10 → wi-100 }`.
7. Graph UI draws the edge from the link; “Show evidence” loads `ASSERTION-99` composition (`knowx` + confirmations).
8. `GET /api/data/abstract?abstractType=KnowXEntity` projects NODE and EDGE subjects together without an abstract collection.

---

## 15. Relation to Format for Dummies

KnowX does **not** change `memorix-record/2`. It adds:

- content type `knowx`,
- object type `assertions`,
- sibling review content,
- materialization policy onto existing relationship links,
- abstract projection `KnowXEntity`.

All identity, revision, composition, raw preservation, and relationship rules from book `01` still apply.

---

*End of Building KnowX as a Native Memorix Content Type.*
