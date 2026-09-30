# Memorix Runtime Data Access Patterns

**Audience:** Application, agent, connector, pipeline-step, Studio/UI, and operator-script developers choosing *which* runtime access method to use for a job. 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Complements:** [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) · [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md) · [Lists, queries, pagination](../../03-lists-queries-pagination/developers/BOOK.md) 
**Status:** Present-tense decision companion — not an OpenAPI dump. Prefer implemented contracts and package tests when wording conflicts with older notes.

---

## How to read this guide

1. Start with the **central decision model** — every later chapter is a specialization of it.
2. Use the **master decision matrix** when you already know the goal and need a one-glance answer.
3. Use numbered chapters when you need the *why*, the opx narrative, and the conflict/retry story.
4. Use the **cookbooks** (investigation / correction / large-data) for bounded recipes you can copy.
5. Use the **decision tree** and **anti-patterns** when you are about to invent a shortcut.
6. Labels used throughout:
 - **Stored** — persisted subject content or relationship links
 - **Virtual / calculated** — composed, expanded, or projected at read time
 - **Operational** — runs, ledgers, artifacts, quarantines (not ordinary subject content)
7. Classification labels for every pattern:
 - **Best** — preferred production path
 - **Acceptable** — supported, sometimes ad-hoc, with clear bounds
 - **Avoid** — works once, fails at scale or under concurrency
 - **Forbidden** — bypasses Memorix law (Mongo, copied payloads, abstract collections, …)

This guide answers one question:

> Given a runtime task, which access method should a client use — and what is best, acceptable ad-hoc, or forbidden?

---

## The central decision model

Memorix exposes many ways to touch data. They are not interchangeable.

> **Address what you already know. Discover what you do not. Compose siblings. Traverse links. Ingest through Memory. Mutate with revision. Scale through pipelines.**

| Situation | First choice |
|---|---|
| You know the exact content address | Exact get / exact write |
| You know properties, not the address | Bounded list / query |
| You need several content kinds for one subject | Composition |
| You need another subject | Relationship traversal / expansion |
| You need a semantic union (People) | Abstract list / get |
| Data arrives from an external system | Memory → raw → pipeline |
| Work is large, repeated, scheduled, or retryable | Pipeline with DataRef + ledger |
| One-off operator investigation | Bounded service API call — never Mongo |

**Runtime boundary (all ordinary clients):**

```text
Client
 → memorix-service (HTTP / OpenAPI)
 → canonical runtime packages
 → organization stores
```

Trusted in-process hosts may call `@x12i/memorix-data` (and siblings) **inside** the platform process with the same contracts. They still must not open Mongo as a product API.

**Clients must never use:** direct Mongo, collection names as business identity, Mongo `_id`, internal storage keys, internal package adapters as remote APIs, legacy Explorer/Hippox/associator routes, arbitrary relationship inserts, or arbitrary Mongo operators.

---

## 1. Client types and access style

Different callers should behave differently even when they share the same HTTP surface.

| Client type | Typical behavior | Prefer | Avoid |
|---|---|---|---|
| Interactive UI | Small pages, current reads, explicit user writes | Exact get, composition, metadata views, cursor pages | Export-sized scans in one HTTP request |
| Agent runtime | Bounded reads, composition/expansion, captured execution context | Compose + expand with caps; store run artifacts | Unbounded fan-out; treating expansion as history |
| Backend service | Point reads/writes and bounded queries | Service HTTP with revision preconditions | In-process Mongo “for speed” |
| Connector | Memory pull and raw landing | Memory + `credentialRef` | Writing `*-snapshots` from the connector |
| Pipeline step | DataRef inputs, canonical ports, idempotent writes | Pipeline ports + ledgers | Embedding batch engines in the step host |
| Batch job | Durable run, paginated input, partial-success ledger | Pipeline definition | List-and-mutate scripts without capture |
| Operator script | Bounded ad-hoc API calls with explicit scope | One revision-safe correction | Shell update-many / silent overwrite |
| Export / report client | Asynchronous export / artifact | Export job + artifact get | Unlimited `listAll` in the report process |

**Ops narrative:** Studio Explore and a host ops console both talk to the same `sandbox*` org with `agentIds: ["opx"]`. The console shows employee **Alex**, work item **WI-100**, and playbook **PB-2**. Neither surface opens Mongo; both load metadata first, then choose exact, list, compose, abstract, or relationship access from this guide.

---

## 2. Master decision matrix

For every runtime goal: preferred method, acceptable ad-hoc, forbidden method, and the consistency / retry story.

| Goal | Best | Acceptable | Forbidden | Consistency / retry |
|---|---|---|---|---|
| Read one known content instance | Service `GET /api/data/content` (exact) | In-process `@x12i/memorix-data` `getContent` | Mongo `findOne` | Current revision; retry transient failures |
| Find records matching fields | Bounded list/query + opaque cursor | Temporary ad-hoc filter with hard limit | Unbounded `listAll` / decoded cursors | Cursor contract; retry **same** query+cursor |
| Read all content about one subject | Explicit composition | Two–three independent exact gets | Flatten siblings into the snapshot; invent `associated*` | Current siblings; per-sibling revisions |
| Read a union such as People | Abstract list / get | Concrete lists + UI label (diagnosis only) | Abstract collection / abstract `recordId` | Metadata-dependent projection |
| Follow relationships | Relationship query / `expandRelationships` | Bounded investigation queries | Client-side org-wide joins; copied payloads | Current targets; unresolved stays unresolved |
| Read current related properties | Related-property / expansion APIs | Two bounded queries | Persist expanded targets on the source | Current; may go stale if cached naïvely |
| Process a small known set | Batch get (if exposed) or bounded list of addresses | Parallel exact gets with concurrency cap | Cartesian fan-out | Per-item |
| Process a large set | Pipeline + DataRef | Async export for reporting | Interactive mega-list | Captured/ledgered; retry failed items |
| Import external data | Memory pull → raw | Controlled source test via Memory | Direct snapshot insert from connector | Source cursor; resume committed cursor |
| Write one content instance | `patch` / `upsert` / `replace` / `remove` + precondition | Operator script through the same API | Blind replace; Mongo update | Exact revision; never blind-retry after stale |
| Update an abstract property | `patchAbstract` reverse write | Temporary concrete patch when mapping is clear | Writing an “abstract record” | Maps to one concrete revision |
| Modify many records | Pipeline / batch with per-item revisions | Capture-all-then-write for tiny sets | Client update-many; list-mutate active sort | Partial success ledger |
| Create relationships | Relationship engine (discover / materialize / rebuild) | Dry-run / verify | Manual link inserts; `associated*` | Idempotent materialization |
| Inspect execution history | Operations / pipeline / Memory APIs | Studio Operate views | Treating ledgers as subject content | Operational identity |
| Inspect evidence / expected slots | `/api/data-journey/*` (matrix, coverage, evidence) | Studio Explore evidence UI | Inventing cells; treating journey rows as subject content | Read-only; views = slots only |
| Export large data | Asynchronous export artifact | Paginated offline consumer with checkpoint | Single-request dump | Export contract |
| Investigate once | Bounded ad-hoc API query | Studio Explore | Direct Mongo shell | Read-only unless labeled write |
| Save a repeated query | Metadata-defined view | Temporary client query | Hardcoded DB query in the product | Versioned with metadata |
| Repeated business process | Pipeline definition | Scheduled Memory + pipeline | UI-embedded “batch engine” | Durable run ledger |
| Propose new object type | Intelligence proposal → human install | Export draft for review | Intelligence auto-publish / AI writing records | Proposal ≠ live metadata |
| Secret to connector | `credentialRef` | — | Secret in body / Memory payload | Never log credentials |

---

## 3. Reading one known item (exact get)

Exact get is the fastest and safest point-read when the client already knows the address.

**Use when you know:**

- `recordId` (subject)
- `objectType` + `contentType` where required
- discriminator value when the content type is multi-instance

**Properties of an exact read:**

- Does **not** compose siblings
- Does **not** expand relationships unless you opt in
- Returned `revision` belongs to **that** content instance only
- Missing content ≠ missing subject (directory may still reserve the id)
- Internal Mongo `_id` is irrelevant

### Recipes (ops)

| Need | Address |
|---|---|
| WI-100 snapshot | `objectType=work-items`, `contentType=snapshots`, `id=wi-100` |
| WI-100 workflow sibling | same subject, `contentType=workflow` |
| Exact raw landing | `contentType=raw` (after Memory) |
| One analysis type | `contentType=analysis` + discriminator |
| One decision type | `contentType=decisions` + discriminator |
| One abstract projection | abstract get for People / KnowXEntity — still virtual |

```http
GET /api/data/content?objectType=work-items&contentType=snapshots&id=wi-100
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

**Best:** service exact get. 
**Acceptable:** in-process `getContent` inside the trusted boundary. 
**Forbidden:** Mongo `findOne` by collection or `_id`.

---

## 4. Reading through lists

Use a list when the client must **discover** a set by object type, content type, filter, sort, time, lifecycle, discriminator, or abstract membership.

### Correct list loop

1. Construct one bounded query.
2. Preserve its exact shape for the whole walk.
3. Request one page (`limit` capped — content lists typically max 200).
4. Process the page.
5. Follow the opaque `nextCursor`.
6. Continue until the cursor is empty/missing.
7. Handle concurrent changes per the cursor consistency model — do not assume snapshot isolation unless documented.

### Do not

- Decode or forge cursors
- Change filters between pages of the same walk
- Request an unbounded page
- Create a new query for every item when one list would do
- Assume a total count exists
- Treat pages as a frozen snapshot of the org

```text
GET ...&limit=50&cursor=<opaque>
→ { records|items, pageInfo: { nextCursor } }
```

See [Lists, queries, pagination](../../03-lists-queries-pagination/developers/BOOK.md) for filter families and operational list params.

---

## 5. Exact read versus list

| Situation | Use |
|---|---|
| Known `recordId` / content address | Exact get |
| Unknown `recordId`, known properties | List / query |
| Several known addresses | Batch get or parallel exact gets (capped) |
| Same subject, several sibling types | Composition |
| Abstract union | Abstract list |
| Different related subjects | Relationship traversal |
| Large unknown set | Pipeline / export |

**Why not list a known id?** A list walk is more expensive, harder to reason about under concurrency, and invites “first hit wins” bugs. Exact get is O(1) identity.

**Why not guess `recordId` from business fields?** External ids live under `concept.identifiers`. Guessing subject ids from titles or provider keys is unsafe; list/filter by identifier fields or resolve through Memory/mapping metadata instead.

**OpX example:** Host knows `WI-100`’s Memorix `recordId` → exact snapshot get. Host only knows provider work-item key → bounded list/filter on identifier fields, then exact get thereafter.

---

## 6. Composition versus multiple gets

**Preferred:** request explicit composition when the client needs several sibling content types for one subject (snapshot + workflow + decisions for `wi-100`).

**Acceptable:** separate exact reads when only one or two independently refreshed siblings are needed (e.g. poll workflow alone).

**Avoid:**

- Fetching every registered sibling automatically
- Flattening siblings into the snapshot payload
- Treating analysis/workflow as relationships
- Caching composition as a new authoritative stored record

Composition is **virtual**. Sibling instances keep independent revisions. Payload size and freshness trade off: compose once for a dossier screen; refresh one sibling when only that pane changed.

```text
Subject wi-100
 ├─ snapshots (revision N)
 ├─ workflow (revision M)
 ├─ decisions[] (per-instance revisions)
 └─ analysis[] (per-instance revisions)
```

**Best:** compose API / `composeSubject`. 
**Acceptable:** multiple gets of **references / envelopes**, assembled in the client without copying neighbor `.data` into the source. 
**Forbidden:** embed copied neighbor payloads (`associated*` revival).

---

## 7. Relationships versus list joins

**Preferred:**

- Relationship traversal when the semantic link is materialized (four-field links)
- Related-property / expansion options when filtering or showing current target properties

**Acceptable ad-hoc:**

- Bounded concrete queries to investigate a *potential* relationship before metadata exists

**Forbidden:**

- Client-side full-organization joins
- Copying target payloads onto the source
- Creating root `associated*`
- Persisting expanded targets
- Manually inserting relationship documents

If a repeated join represents real domain meaning (people assigned to work items), author relationship metadata and run discovery/materialization — do not keep re-joining in every client.

**Ops path:**

```text
Metadata: people-assigned-to-work-items
 → relationship engine discover / materialize
 → GET content?expandRelationships=true
 → unresolved targets shown explicitly
 → fetch target snapshots only as needed
```

Clients may inspect definitions, trigger discovery/verify/rebuild where exposed, and query/traverse links. Clients may **not** invent unresolved recordIds or store relationship evidence on the link document.

---

## 8. Abstract versus concrete access

**Use abstract reads when:**

- The client wants a semantic union such as **People** (employees + contractors)
- It needs the shared abstract property contract
- Concrete member identity must still be retained in the projection

**Use concrete reads when:**

- Member-specific properties are needed
- The client already knows the object type
- A filter cannot be pushed through abstract bindings
- An abstract mapping is not reversible

`agentIds[]` determines **available abstract metadata** (and effective types/views). It does **not** hide organization data as a row-level security mask.

Abstracts are **virtual**. There is no abstract collection and no abstract `recordId`. Writes use `patchAbstract` → reverse mappings → one concrete writer patch.

**Best:** abstract list for unified People screens. 
**Acceptable:** concrete lists + label in UI for diagnosis. 
**Forbidden:** abstract collection writes; inventing abstract records.

---

## 9. Metadata-defined views versus ad-hoc queries

| | Ad-hoc query | Metadata-defined view |
|---|---|---|
| Purpose | Exploration | Product contract |
| Lifetime | Temporary | Versioned with installed metadata |
| Author | Client | Metadata author / Studio Design |
| Validation | Client diligence | Schema / install validation |
| Clients | One script | Many UIs and agents |

**Create a view when:**

- The same query/projection appears repeatedly
- Multiple clients need the same shape
- The result has product meaning
- The query needs governed bounds/projection

**Do not** create a metadata view for every temporary investigation. Bounded ad-hoc queries are fine for one-off ops work.

**Host app list screen recipe:**

1. Load list/view metadata from `/api/metadata`
2. `GET /api/data/content` or abstract list with cursor
3. Render columns from descriptors — do not hardcode field sets

---

## 10. Direct writes and the read-modify-write loop

Use direct writes for **one known content instance**.

**Supported patterns:** `add` (absent), `upsert` (absent or exact revision), `patch` (exact revision), `replace` (exact revision), `remove` (exact revision), `patchAbstract` (exact revision on the concrete target).

### Best-practice RMW

1. Read current content when necessary.
2. Retain its `revision`.
3. Compute the intended change.
4. Send the **smallest** valid mutation (`patch` over full `replace` when possible).
5. Supply exact revision / `absent` precondition.
6. Handle stale conflict explicitly.
7. Use the returned revision.

### Success path

```text
GET content → revision 4
compute change
PATCH with expectedRevision 4
success → revision 5
```

### Conflict path

```text
GET content → revision 4
another client writes → revision 5
PATCH expecting 4 → 409 stale
refetch revision 5
reconcile intent (do not blindly overwrite)
PATCH expecting 5
```

**Safe automated conflict strategies:** abort and report; refetch and recompute; merge only known independent fields; route to workflow/operator decision.

**Never:** omit preconditions; turn a stale patch into a blind upsert; overwrite the full record when a small patch is enough; modify immutable envelope fields; change discriminator in place; edit Mongo documents directly.

---

## 11. Ad-hoc writes versus list-driven writes versus pipelines

### Ad-hoc writes (acceptable when tiny and explicit)

Acceptable ad-hoc writing means: one-off mutation through `memorix-service`, explicit scope (`sandbox*` + `opx`), exact content address, exact revision, validated payload, correlation/request ID, and clear operator evidence.

**Acceptable examples:** correct one work-item title; archive one content instance; update one workflow sibling; patch one reversible People property.

**Not acceptable:** Mongo shell mutation; update-many over a collection; manually writing links; bypassing directory registration; rewriting without revision; copying related payload; changing metadata mid-job.

### List-driven writes (dangerous by default)

```text
list page → immediately update each result → request next page
```

If writes change active sort/filter fields, items move between pages; you skip or double-process.

**Preferred for anything beyond a handful of rows:**

1. Capture stable input addresses and revisions into a DataRef / durable input set.
2. Process that captured set through a pipeline.
3. Track per-item success/failure.
4. Retry failed items only.

**Small bounded ad-hoc exception:**

1. List and capture all addresses/revisions first.
2. Stop pagination.
3. Review the bounded set.
4. Apply exact-revision writes.
5. Report stale conflicts individually.

Do not mutate the active list while relying on its cursor unless the API explicitly guarantees safety for that operation.

### Pipelines (preferred large-operation mechanism)

Use pipelines when work is repeated, scheduled, long-running, multi-step, large batch, failure-prone, dependent on captured context, relationship-producing, service-calling, or requiring retry/resume/audit.

Pipelines give you: one durable run ledger, step attempts, at-least-once execution with idempotent mutation ports, DataRef/artifacts, partial-success ledger, retry-failed-step-only, captured input revisions/context, and the same runtime for scheduled and on-demand.

**Do not** build a second batch engine inside a client or UI.

| Scale | Mechanism |
|---|---|
| One instance | Direct revision-safe write |
| Small known set | Batch request or capture-then-write |
| Large / long / retryable | Pipeline |
| Full export | Asynchronous artifact |
| Cross-record business operation | Pipeline / workflow |
| Global atomicity across many records | Unsupported unless an explicit backend capability says otherwise |

---

## 12. Batch, export, and performance-aware choices

| Pattern | Latency | Scale | Consistency | Best use |
|---|---|---|---|---|
| Exact get | Lowest | One instance | Current | Known address |
| List page | Low | Bounded set | Cursor contract | Discovery |
| Composition | Moderate | One subject | Current siblings | Subject detail |
| Abstract union | Moderate | Bounded cross-type | Metadata-dependent | Semantic lists |
| Relationship expansion | Fan-out dependent | Bounded | Current targets | Related context |
| Batch | Moderate | Small known set | Per-item | Client batch |
| Pipeline | Async | Large/complex | Captured/ledgered | Production processing |
| Export artifact | Async | Very large | Export contract | Reporting/archive |

For each batch-like option, check OpenAPI for real limits, ordering, per-item preconditions, partial success, atomicity, retry, idempotency, and returned revisions. Prefer documented caps over inventing “page size = org size.”

**Interactive vs background:** interactive clients stay on small pages, low fan-out, fast bounded expansions, clear loading/errors, and current data. Background clients use durable runs, DataRef, checkpoint/resume, retries, captured context, and larger-but-bounded pages. Never run an export-sized scan inside an interactive HTTP request.

---

## 13. Memory as the preferred ingestion mechanism

When data comes from an external source, land it through Memory first.

```text
source (opx-source)
 → Memory pull (credentialRef, read-only connector)
 → exact raw V2 (*-raw)
 → downstream pipeline maps / validates / writes subject content
 → optional relationship materialization
```

**Not:** connector → snapshot collection directly.

Covered concerns: scheduled knowledge pulls, on-demand context pulls, source cursor, exact raw payload, content-hash dedup, TTL/discard for context mode, quarantine, failure followed by successful later pull, `credentialRef` only, read-only source interaction.

Memory stops at raw handoff. Promote, analysis, and relationship discovery belong to pipelines and the relationship engine — not the connector.

**Best:** Memory pull. 
**Forbidden:** writing `*-raw` or snapshots from a random script that skips Memory and directory rules; secrets in the request body.

---

## 14. Relationship creation

Runtime clients have a narrow, intentional set of options.

**Preferred:**

1. Define relationship metadata.
2. Run discovery / materialization.
3. Verify / rebuild explicitly when needed.

**Provider relationship-shaped input:**

1. Land it raw via Memory.
2. Metadata maps provider identifiers.
3. Relationship engine resolves `recordId`s.
4. Materialize four-field links (navigation only).

**Clients may:** inspect definitions; trigger discovery/verify/rebuild where exposed; query/traverse links; expand on read.

**Clients may not:** insert arbitrary links; copy associated target data; create unresolved/invented recordIds; store relationship evidence on links; pin current revisions on the link as history (capture that in operational artifacts instead).

---

## 15. Workflow, analysis, and decision content

### Workflow

Workflow is ordinary sibling content about the subject — not a separate persistence product.

**Best:** exact workflow read; patch/replace with revision; explicit composition for subject context; pipeline/workflow operation for repeated transitions. 
**Ad-hoc:** one revision-safe workflow correction. 
**Forbidden:** workflow-specific direct collection writes; flattening workflow into snapshot; a second “workflow service” with different semantics.

### Analysis, decision, discovery

- Discriminator required/default rules come from metadata profiles
- Multiple instances per subject are normal
- Exact addressing + independent revisions
- List by discriminator when discovering instances
- No in-place discriminator change (remove + recreate when the product allows)
- Outputs from AI/services are still ordinary V2 content once written

**Best:** pipeline produces a validated typed instance; clients read exact type or list instances. 
**Ad-hoc:** revision-safe correction of one existing instance if product rules allow.

---

## 16. Intelligence proposals

Clients may request profiling, inspect evidence, review proposals, export metadata drafts, and compare with installed metadata.

Clients may **not** treat proposals as live metadata, auto-install AI output, allow AI to write records/links, or bypass insufficient-evidence outcomes.

The explicit metadata install/publish operation is separate (`/api/metadata` or Studio Design). Intelligence proposes; humans install.

**Ops story:** profiling observes employee/contractor shapes in `sandbox*`, produces a People abstract proposal, an operator reviews evidence in Studio, then installs. Until install, product screens keep using the previously effective metadata.

---

## 17. Current versus captured reads

| Need | Use |
|---|---|
| Current application display | Current read / expansion |
| Reproducible job retry | Captured execution context |
| Audit of what a job saw | Run / operational artifact |
| Current related record | Relationship expansion |

Current runtime read returns current content/revision; relationship expansion loads **current** target content.

Captured execution context stores exact content/revisions used by a run; it remains unchanged when current content changes; it belongs in operational artifacts.

**Do not** pin revisions on relationship links. **Do not** store a current expansion as if it were historical job evidence.

---

## 18. Caching and retry choices

### Caching

- Cache effective metadata by checksum / install identity
- Cache immutable captured artifacts according to retention
- Carefully cache current records using revision / ETag where supported
- Treat expanded relationships as current views that may become stale
- Do not cache cursors as permanent identities
- Do not share scoped artifacts across orgs
- Invalidate or update local cache after successful writes

### Retry

| Operation | Retry rule |
|---|---|
| Exact read | Retry transient failures |
| List page | Retry same cursor/query |
| Add absent | Check whether creation succeeded before repeating |
| Patch revision | Never retry after stale without refetch |
| Pipeline start | Use idempotency / run identity |
| Failed step | Retry failed step only |
| Memory pull | Resume committed cursor |
| Relationship materialization | Idempotent rerun |
| Artifact get | Retry transient; not wrong-org / not-found |
| Export | Resume / inspect operation |

---

## 19. Observability

Every client pattern should carry enough identity to debug without opening Mongo:

- Correlation / request ID
- Run ID where async
- Step / attempt ID
- `recordId` / content address
- Expected and result revision
- `sourceId` / `pullId` where Memory
- `relationshipDefinitionId` where relationship operation
- Artifact reference where applicable

**Do not log:** credentials, unrestricted raw payloads, sensitive provider data unnecessarily, Mongo connection details.

---

## 20. Ad-hoc investigation cookbook

Every recipe is **bounded** and **read-only** unless labeled as a write. Scope: `sandbox*` + `opx`.

1. **Find a work item by external identifier** — bounded list/filter on `concept.identifiers` fields for `work-items` / `snapshots`; then exact get.
2. **List active work-item snapshots** — content list with lifecycle/state filter + cursor; stop when done.
3. **Inspect every analysis for WI-100** — list `analysis` for `recordId=wi-100` (or compose and read the analysis array); note discriminators.
4. **Compose WI-100 snapshot / workflow / decisions** — explicit composition; do not flatten.
5. **List People across employees and contractors** — abstract People list with cursor.
6. **Find People related to WI-100** — relationship query / expansion from the work item; show unresolved explicitly.
7. **Find relationships whose target has a current property** — related-property / expansion path; keep bounds.
8. **Inspect unresolved links** — relationship query filtered by unresolved target status.
9. **Inspect a failed pipeline run** — operations / pipeline run + attempt APIs; read ledger, not subject collections.
10. **Inspect Memory quarantine** — Memory quarantine list with limit/cursor.
11. **Compare current content with captured job input** — exact get vs run artifact / DataRef payload.
12. **Preview an intelligence proposal** — intelligence proposal get/compare; do not install.
13. **Inspect expected-vs-filled coverage for an object type** — `POST /api/data-journey/coverage` (views as slots only); drill with `/api/data-journey/evidence/:ref` when a cell is filled.

---

## 21. Ad-hoc correction cookbook

Safe one-off writes. Each requires pre-read, exact revision, request, response, conflict behavior, and correlation id.

1. **Patch one concrete property** — GET snapshot → `patch` with `expectedRevision` → handle 409.
2. **Patch one abstract reversible property** — `patchAbstract` People field → reverse map → concrete revision.
3. **Correct one workflow sibling** — exact workflow GET → patch/replace with revision.
4. **Archive one content instance** — lifecycle/archive write through the data plane with precondition.
5. **Change discriminator** — remove old instance with exact revision → add new instance with `absent` (never in-place discriminator edit).
6. **Retry one failed pipeline step** — operations API retry-failed-step; do not re-run the whole org scan casually.
7. **Rebuild one relationship definition** — relationship rebuild for that definition id only.

**Forbidden corrections:** Mongo update, blind upsert after stale, manual link insert, rewriting raw into snapshot without a pipeline when Memory ownership applies.

---

## 22. Large-data cookbook

| Need | Pattern |
|---|---|
| Paginated processing | Stable query + opaque cursor + checkpoint |
| Captured-address set | Materialize DataRef / address list first |
| Pipeline batch | Pipeline definition + per-item ledger |
| Partial-success retry | Retry failed items/steps only |
| Asynchronous export | Export job → artifact retrieval |
| Restart / resume | Run identity + committed cursors / checkpoints |

**When a simple script becomes unsafe:** the set no longer fits a reviewed capture; writes affect list membership; runtime exceeds interactive timeouts; you need audit, resume, or partial success. At that point, author a pipeline — do not keep growing the script.

---

## 23. Best / acceptable / forbidden catalog (summary)

| Goal | Best | Acceptable ad-hoc | Forbidden |
|---|---|---|---|
| Read one snapshot | Service exact GET | In-process `getContent` | Mongo `findOne` |
| Show subject dossier | Compose API | Multiple gets of references only | Embed copied neighbor payloads |
| Unified People list | Abstract list | Concrete lists + UI label | Abstract collection writes |
| Patch a field | `patch` + `expectedRevision` | Upsert with precondition | Blind replace without revision |
| Link two subjects | Relationship engine / pipeline step | Verify / dry-run | Manual link collection inserts |
| Land vendor JSON | Memory pull | Controlled Memory test pull | Writing `*-raw` / snapshots from a random script |
| Propose new OT | Intelligence proposal → human install | Draft export for review | Intelligence auto-publish |
| Secret to connector | `credentialRef` | — | Secret in body / Memory payload |
| Update 10,000 records | Pipeline | None | Client update-many / list-mutate |
| Find current related data | Expansion | Bounded two-query investigation | Copy payload onto source |
| Reusable filtered screen | Metadata view | Temporary bounded query | Hardcoded DB query |

---

## 24. Anti-pattern catalog

Explain why these fail in production:

1. **Mongo as API** — bypasses revision, directory, abstracts, relationship enforcement, and audit.
2. **`associated*` revival** — copied payloads go stale and break writes; navigation must be four-field links.
3. **Abstract `recordId` / abstract collections** — abstracts are virtual; reverse-write maps to concrete.
4. **Silent multi-instance overwrite** — ignoring discriminators merges distinct analyses/decisions.
5. **AI as source of truth** — intelligence proposes; humans install metadata; AI must not write records/links.
6. **Unbounded `listAll`** — interactive timeouts, memory blowups, and inconsistent partial views.
7. **Decoding cursors** — cursors are opaque server contracts; forging them skips or duplicates rows.
8. **List-and-mutate active sort fields** — items migrate across pages mid-walk.
9. **Blind upsert after stale revision** — overwrites a newer operator/agent edit.
10. **Client-side organization-wide joins** — Cartesian cost and duplicated join logic; author relationships instead.
11. **Writing raw source data directly as snapshots** — loses exact provider evidence and Memory cursor/quarantine semantics.
12. **Pipeline logic embedded in UI** — no durable ledger, no safe resume, no shared audit.
13. **`agentIds` as record visibility filters** — agent ids select effective metadata, not row ACLs.
14. **Treating operational artifacts as subject content** — runs/quarantines are not `memorix-record/2` product subjects.
15. **Storing current expansion as historical job evidence** — expansion is current; capture revisions in run artifacts.
16. **One client per old API** — obsolete Explorer/Hippox/associator routes are not the Memorix service boundary.
17. **Relationship sibling documents as authoritative storage** — authoritative links live in the relationship store, not copied into subject siblings.

---

## 25. Decision tree

```text
Do you know the exact content address?
├─ Yes → exact read / exact revision-safe write
└─ No → bounded list/query (then exact thereafter)

Do you need several content types for the same subject?
├─ Yes → composition
└─ No → keep exact content read

Do you need another subject?
├─ Existing semantic link → relationship traversal / expansion
├─ Investigating a possible link → bounded ad-hoc query
└─ Repeated meaningful join → relationship metadata + discovery

Is the write one small known instance?
├─ Yes → revision-safe direct write
└─ No → capture addresses → batch/pipeline

Does data come from an external source?
└─ Memory → raw first → pipeline promote

Is the work large, repeatable, scheduled, or retryable?
└─ Pipeline (DataRef + ledger)

Is this a one-off investigation?
└─ Bounded ad-hoc API query — never direct Mongo

Need evidence cone / expected slots for Explore?
└─ /api/data-journey/* (read-only) — see Runtime Data Client §17

Is this a reusable product screen/query?
└─ Metadata-defined view (not a hardcoded DB query)

Is this a metadata shape suggestion?
└─ Intelligence proposal → human install (never auto-publish)
```

Process debug (`/health`, `/_live`) is not an access pattern for domain data — see [Platform Overview](../../00-platform-overview/developers/BOOK.md). Remote clients do not install `@x12i/core-service` / ports kits.
---

## 26. Host recipes (ops)

### A. Host app list screen

1. Resolve scope: `sandbox*` + `opx`.
2. Load list/view metadata from `/api/metadata`.
3. Call content or abstract list with cursor and governed `limit`.
4. Render columns from descriptors — do not hardcode field sets.
5. On row open: exact get or compose for the dossier.

### B. Safe concurrent edit

1. GET content → note `revision`.
2. PATCH with `expectedRevision`.
3. On 409: GET again, merge only safe fields or abort to the operator, retry with the new revision.

### C. Graph neighborhood

1. GET content with `expandRelationships=true` **or** relationships query.
2. Show unresolved targets explicitly.
3. Fetch target snapshots only as needed — never copy `.data` onto the source.

### D. Ingest then relate

1. Memory pull from `opx-source` with `credentialRef`.
2. Pipeline maps raw → snapshots for employees / work-items / procedures.
3. Relationship engine materializes assignments for WI-100 ↔ Alex.
4. Explore composes WI-100 and expands links.

---

## 27. Conformance checklist

- [ ] Every call sends `x-memorix-org-id` and `x-memorix-agent-ids` (plural)
- [ ] Acceptance uses fresh `sandbox*` + `opx` — never live customer orgs
- [ ] Exact address → exact get; discovery → bounded list
- [ ] Composition for same-subject siblings; relationships for other subjects
- [ ] Abstracts stay virtual; writes reverse-map to concrete
- [ ] Writes carry `absent` or exact revision; 409 triggers refetch, not blind upsert
- [ ] External data lands through Memory; secrets only as `credentialRef`
- [ ] Links come from the relationship engine; no manual inserts / `associated*`
- [ ] Large/repeated work uses pipelines + DataRef + ledger
- [ ] Intelligence proposes; humans install
- [ ] No direct Mongo domain access from ordinary clients
- [ ] Correlation ids present; credentials and raw secrets never logged

---

## Next

- Wire these choices through the HTTP/SDK surface: [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md)
- Deepen list/cursor contracts: [Lists, queries, pagination](../../03-lists-queries-pagination/developers/BOOK.md)
- Envelope and revision law: [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md)
- Ingest and links: [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md)
- Durable processing: [Pipelines](../../08-pipelines/developers/BOOK.md)
- Proposals, not auto-install: [Intelligence](../../10-intelligence/developers/BOOK.md)

*End of Memorix Runtime Data Access Patterns (Developers).*
