# Building Memorix Pipelines — Developers

**Audience:** Pipeline authors, service developers, connector and AI-job developers, operators, and platform integrators. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-pipeline`, `@x12i/memorix-pipeline-runtime`, `@x12i/memorix-mapping`, `@x12i/memorix-memory`, `@x12i/memorix-data`, `@x12i/memorix-relationships`, `@x12i/memorix-metadata`, `@x12i/memorix-service`, `@x12i/memorix-opx-pack`. 
**Prerequisites:** [Platform overview](../../00-platform-overview/developers/BOOK.md) · [Services](../../07-services/developers/BOOK.md) · [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) · [Metadata & mappings](../../05-metadata-agents-abstracts/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation for the Memorix pipeline runtime. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — one pipeline runtime, many patterns.
2. Learn **definition → DAG → run/step/attempt → artifacts**.
3. Walk **every step kind**, then the reusable **patterns**.
4. Finish with **AI**, **operations**, and the **complete opx tutorial**.
5. Pipelines are **side C** — author vocabulary (A) and services (B) first; see [Getting started — three sides](../../14-getting-started-and-tutorials/developers/BOOK.md).
6. Labels: **Stored** subject content · **Virtual** composition/abstracts · **Operational** runs, attempts, artifacts.

Every example uses a fresh `sandbox*` organization, agent `opx`, and subjects **Alex**, **WI-100**, **PB-2**. Never reuse live customer orgs for acceptance.

---

## The central mental model

A Memorix pipeline is a **declarative graph of steps** executed by one durable runtime.

> **Pipelines orchestrate the work. Steps declare behavior. Mappings transform. Services compute or act. Canonical ports read and write. Artifacts carry large data. The durable ledger makes execution retryable and understandable.**

A pipeline coordinates:

- pulling external data and consuming Memory raw,
- mapping and normalization,
- validation, identity, and record writes,
- relationship discovery and materialization,
- composition and enrichment,
- analysis, decisions, narratives, workflows,
- external actions (via services),
- verification and maintenance.

### One pipeline model

Ingestion, enrichment, relationships, AI jobs, workflows, maintenance, scheduled jobs, on-demand jobs, and batches are **patterns** — not separate engines.

All pipelines share:

| Surface | Package / contract |
|---|---|
| Definition schema | Agent metadata + pipeline definition types |
| Step taxonomy | `StepKind` in `@x12i/memorix-pipeline` |
| Service registry | Logical `serviceId` → binding |
| Runtime | `@x12i/memorix-pipeline` |
| Operational ledger | `@x12i/memorix-pipeline-runtime` |
| Schedule model | Schedule definitions referencing pipelines |
| DataRef / artifacts | Inline under threshold; artifacts above |
| Scope | `{ orgId, agentIds[] }` captured on the run |

HTTP: `memorix-service` `/api/pipelines`. OpenAPI: `GET /api/openapi.json`.

### Pipeline versus mapping versus service

| Construct | Owns |
|---|---|
| **Mapping** | Pure deterministic field transform AST (`@x12i/memorix-mapping`) |
| **Service** | Custom / external / AI capability |
| **Pipeline** | Ordering, retries, resume, run evidence, step graph |
| **Memory** | Exact source landing (`*-raw`) |
| **Relationship engine** | Link compile / discover / materialize |
| **Data plane** | Revision-safe reads/writes |

Use a **mapping** when the transform is pure, deterministic, and expressible in the AST. 
Use a **service** when you need custom code, remote I/O, AI, or a reusable external action. 
Use a **pipeline** when operations must be ordered, several components participate, work needs retry/resume, work is scheduled, partial success matters, exact inputs must be captured, or operational evidence is required.

### Pipeline versus workflow

A pipeline describes **technical execution**. Workflow content describes the subject’s process state as ordinary V2 sibling content. A pipeline may read/update workflow through the writer and invoke workflow-related services — it does not invent a separate workflow database.

### Pipeline versus Memory

Memory owns connector/cursor/quarantine semantics and raw landing. A pipeline may trigger Memory and consume raw results; it must not recreate those semantics.

### Pipeline versus relationship engine

The pipeline orders discovery, write, verify, and rebuild. The engine owns deterministic relationship IDs, candidate/link behavior, storage routing, and link writes.

```mermaid
flowchart LR
 Mem[Memory raw] --> Pipe[Pipeline steps]
 Pipe --> Map[Mapping]
 Pipe --> Svc[Service / AI job]
 Pipe --> Write[Data plane write]
 Write --> Rel[Relationship materialize]
 Pipe --> Art[Artifacts / ledgers]
```

See also [diagrams/pipeline-flow.md](../diagrams/pipeline-flow.md).

Studio Operate evidence:

![Failed step](../screenshots/13-failed-pipeline-step.png)

![Successful retry](../screenshots/14-successful-retry.png)

![Captured context artifact](../screenshots/15-artifact-captured-context.png)

![Pipeline designer](../screenshots/placeholder-pipeline-designer.png)

---

## 1. Pipeline definition

### Identity

- Stable pipeline metadata ID (`pipelineId`) belongs to an agent (e.g. `opx`).
- Inheritance and child replacement follow multi-agent metadata rules.
- Pipeline ID is **not** a run ID.
- Metadata does not hold runtime state; fingerprints and build evidence live on the run.
- Pack versioning belongs on `/api/metadata/versions` (Magit-backed when enabled); do not invent parallel metadata-version stores in pipelines.

### Scope

Every run uses:

```ts
{
 orgId: string; // e.g. sandbox7a3c — complete data universe
 agentIds: string[]; // e.g. ["opx"] — effective metadata only
}
```

Scope is captured on the run. Every step receives the same canonical scope. Steps must not reinterpret scope. `agentIds` does not filter organization data.

```http
x-memorix-org-id: sandbox7a3c
x-memorix-agent-ids: opx
```

### Definition fields (runtime)

Core runtime shape (`PipelineDefinition` in `@x12i/memorix-pipeline`):

```ts
type PipelineDefinition = {
 pipelineId: string;
 version: string;
 description?: string;
 steps: StepDefinition[];
 services?: ServiceRef[];
 schedules?: ScheduleDefinition[];
 retryPolicy?: RetryPolicy;
 dataRefThresholdBytes?: number; // default 1_048_576
 metadata?: Record<string, unknown>;
};

type StepDefinition = {
 stepId: string;
 stepKind: StepKind;
 label?: string;
 dependsOn?: string[];
 inputs?: DataRefExpr[];
 outputKey?: string;
 retryPolicy?: RetryPolicy;
 idempotencyKeyExpr?: string; // required for mutating steps
 port?: string;
 portConfig?: unknown;
 serviceId?: string;
 batchSize?: number;
 atomicBatch?: boolean; // opt-in; rejected unless adapter supports
 timeoutMs?: number;
 disabled?: boolean;
 inputSchema?: unknown;
 outputSchema?: unknown;
};
```

Agent-pack metadata may use a lighter authoring shape (`id`, `name`, `trigger`, `mode`, `steps[]` with `kind` / `serviceId` / `mappingId`). The runtime compiles or binds that into the executable definition. Always validate packs with `@x12i/memorix-metadata` before install.

### Inputs and outputs

**Inputs:** small inline JSON, DataRef/artifact, record/content address, list/query, abstract reference, relationship reference, Memory source/pull reference, captured context, batch manifest, workflow reference, external trigger payload.

**Outputs:** inline result, DataRef, record address/revision, relationship run result, partial batch manifest, external action receipt, workflow/analysis/decision/narrative references, diagnostics.

Prefer references to stored results over copying large payloads into the run ledger. Default DataRef threshold: **1 MiB**.

### DAG and dependencies

Rules:

- Unique `stepId`s
- `dependsOn` edges; topological execution
- Fan-out / fan-in and parallelism for independent branches
- Cycle rejection; unreachable steps rejected at validate
- Output-to-input via `inputs` DataRef expressions (`fromStep`, `key`, `path`)
- Disabled steps skipped

Loops are not a graph feature. Repeated work uses batches, retries, schedules, or an explicit redesign — not hidden cycles.

### Control flow (supported)

Sequential execution · parallel independent branches · per-item batch work · short-circuit on terminal failure · continue-on-item-failure for batches · optional/disabled steps · cancellation.

**Unsupported as global features:** cross-service distributed transactions, hidden graph cycles, silent compensation without an explicit step. Atomic batch is **opt-in** and only when the backing port declares support.

---

## 2. Execution model

### Run, step, attempt

```text
Pipeline definition
 → Run (one execution)
 → Step (one node in the definition)
 → Attempt (one try)
```

Retries create **attempts**; they do not duplicate logical steps.

### Run statuses

| Status | Meaning | Terminal? |
|---|---|---|
| `pending` | Queued | No |
| `running` | Active | No |
| `succeeded` | All required work ok | Yes |
| `failed` | Terminal failure | Yes |
| `partial` | Explicit partial success (e.g. batch) | Yes |
| `cancelled` | Operator/runtime cancel | Yes |

### Step statuses

`pending` · `running` · `succeeded` · `failed` · `skipped`

### Durable production runtime

Production requires durable run ledger, durable artifact store, real canonical ports, real service bindings, and explicit production mode.

Production rejects: missing ledger, missing artifact store, required missing ports, stub services without opt-in, in-memory operational fallback presented as prod, unknown step kinds, invalid definitions.

Development stubs require explicit opt-in.

### At-least-once execution

A mutating step may be attempted again. Services and mutation ports must be idempotent. A successful external effect may occur before the runtime sees the response — retries must not create duplicate records, links, or external actions.

### Idempotency

| Concern | Mechanism |
|---|---|
| Memory pulls | Cursor + content-hash dedup |
| Raw persistence | Content hash / absent-or-revision |
| Record writes | Precondition + idempotency key |
| Relationship writes | Deterministic `relationshipId` |
| Mapping | Pure replay |
| Analysis / decision / narrative writes | Discriminator + revision / key |
| External actions | Mandatory key + receipt reuse |
| AI jobs | Captured input; one accepted mutation |
| Batch items | Per-item status (`already_applied`) |
| Artifacts | Content hash |

Mutating step kinds include: `persist-raw`, `write-record`, `relationship-write`, `workflow`, `narrative`. These require `idempotencyKeyExpr`.

### Retry

Default policy: `maxAttempts: 3`, `backoffMs: 1000`, `backoffMultiplier: 2`, `maxBackoffMs: 60000`.

Classify errors as retryable vs terminal. Support automatic retry, manual retry of one failed step, and retry of failed batch items only. Each attempt is recorded.

### Resume

If the runtime process stops, the durable ledger determines completed steps. Succeeded upstream work is not rerun unnecessarily. Failed/incomplete work resumes with captured context and stable artifact references.

### Partial success

Examples: record write succeeded + relationship write failed; valid batch items + invalid items. Per-item ledger; retry failed portion only; final run status may be `partial`; artifact holds the partial manifest.

### Atomicity

Default: **no** global pipeline transaction. Successful prior steps remain successful. Atomic batch is opt-in only when supported — otherwise rejected before execution. Do not claim cross-service global atomicity.

### Cancellation

Cancel queued work or active attempts. Respect remote-service limits. If an external side effect may already have occurred, record uncertainty honestly. Retain artifacts per retention policy.

---

## 3. Data movement

### Inline vs DataRef

Use inline for small JSON only. Use artifacts for large payloads, batches, profiles, model responses, documents, captured context, and exports.

```ts
type DataRefV2 = {
 kind: "inline" | "artifact";
 data?: unknown;
 artifactId?: string;
 contentHash: string;
 sizeBytes: number;
 // optional addressing / association
 collection?: string;
 objectType?: string;
 contentType?: string;
 recordId?: string;
 runId?: string;
 stepId?: string;
 attemptId?: string;
 mediaType?: string;
};
```

Wrong-org or missing/expired artifacts fail closed with structured errors.

### Captured inputs

Before retry-sensitive work, capture exact record revisions, selected sibling content, abstract projections, relationship-expanded content, mapping/service fingerprints where contracted, prompt/template fingerprint for AI, and source/pull references.

**Record reference** asks for *current* Memorix content. **Captured DataRef** asks for the exact artifact frozen for the run. Retries use captured context even if Explore data later changes.

### Batch manifests

Per item: `itemId`, content address/reference, expected revision, status (`succeeded` | `failed_retryable` | `failed_terminal` | `skipped_dependency` | `already_applied`), attempt, output reference, error, retry eligibility.

---

## 4. Step types, one by one

Registered `StepKind` values:

`memory-pull` · `persist-raw` · `map-normalize` · `validate` · `identity-dedupe` · `write-record` · `relationship-discover` · `relationship-write` · `compose` · `verify` · `workflow` · `enrich` · `analyze` · `decide` · `narrative`

Behavioral steps may reference `serviceId` for custom/AI work. Steps may also declare a unified **`target`**:

| `target.kind` | Runtime step |
|---------------|--------------|
| `service` | Behavioral kind + worker/capability invoke |
| `ai-service` | `analyze` + `ai-services/1` |
| `connector` | `memory-pull` |
| `pipeline` | `run-pipeline` (child `PipelineRun`, lineage + depth guards) |
| `runx` | `runx` (`runx.run` when configured) |

Pipelines are also callable as services: `POST /api/pipelines/:id/invoke` and `POST /api/capability/invoke` with `serviceId: "pipeline:{id}"`.

Generic invoke is expressed through target/kinds (and pack-level `invoke-service` with a resolvable serviceId) — not a second runtime.

### 4.1 `memory-pull`

**Purpose:** Invoke one configured Memory source.

Cover: scheduled/on-demand, knowledge vs context mode, `sourceId`, workRef, cursor, pull/run reference, quarantine, context expiry, dedup, exact raw payload. Credentials via `credentialRef` only.

Memory owns raw landing end-to-end for the pull; `persist-raw` is used when the graph needs an explicit handoff step in front of later ports — do not document two competing “ways to land raw.”

**Ops:** Pull playbooks from `opx-source` into `sandbox*`; land raw for **PB-2**.

### 4.2 `persist-raw`

**Purpose:** Persist normalized Memory handoff as `<objectType>-raw` with exact provider `.data`, provenance, absent/revision behavior, dedup hash, directory registration — when the plan separates pull from persist.

**Anti-pattern:** Decorating raw `.data` or promoting to snapshot inside this step.

### 4.3 `map-normalize`

**Purpose:** Execute the shared mapping AST (`@x12i/memorix-mapping`).

Source mapping, registered transforms, no arbitrary JavaScript, no I/O, deterministic replay. Mapping errors are structured. Prefer this over inventing a service for renames/shapes.

### 4.4 `validate`

**Purpose:** Validate data/drafts/contracts.

Distinguish V2 format validation, metadata validation, mapping output validation, service output validation, and domain validation services. Output structured errors — not message-only failures.

### 4.5 `identity-dedupe`

**Purpose:** Establish or resolve identity safely.

`recordId`, external identifiers, record directory, Memory content hash, duplicate identity conflict, semantic duplicate *candidates*. No silent merge. No invented record IDs.

### 4.6 `write-record`

**Purpose:** Canonical writer — `add` | `upsert` | `patch` | `replace` | `remove`.

Absent/revision preconditions, discriminator addressing, lifecycle, stale conflicts, directory behavior, idempotency, partial batch writes. This is how drafts become stored subject content.

### 4.7 `relationship-discover`

**Purpose:** Compile/evaluate relationship metadata and calculate expected candidates.

Abstract endpoint unions, deterministic operators, registered resolvers, provider raw references, bounded discovery plans, dry-run, diagnostics. Discovery-only does not mutate links.

### 4.8 `relationship-write`

**Purpose:** Materialize candidates through the relationship engine.

Deterministic `relationshipId`, four-field link, idempotent writes, category routing, stale-link removal where required. No copied payload. No manual arbitrary links. Partial failure/retry supported.

### 4.9 `compose`

**Purpose:** Retrieve selected sibling content for one `recordId`.

Selected content types, arrays per type, discriminated instances. No flattening. No relationship definition. Prefer captured composition for retry-sensitive downstream AI/analysis.

### 4.10 `enrich`

**Purpose:** Deterministic or service-based enrichment.

Preferred flow: capture → service/mapping → validate → `write-record`. Do not hide uncontrolled persistence inside enrich.

**Ops:** Enrich **WI-100** priority via `opx-completion` / enrich service.

### 4.11 `analyze`

**Purpose:** Produce analysis content/artifacts.

Captured context, deterministic or AI service, required `analysisType` discriminator, output validation, DataRef, sibling V2 persistence through writer, repeated-run idempotency.

### 4.12 `decide`

**Purpose:** Produce decision/recommendation content with `decisionType`.

Consume analysis inputs; keep rationale as domain content where appropriate; operational provenance separate. A decision does **not** perform an external action — that is a later action service step.

### 4.13 `narrative`

**Purpose:** Produce narrative content or artifact.

Current/captured context, relationship expansion, deterministic/AI service, validation, content versus artifact. No legacy narrative mutation path. Mutating when it persists — requires idempotency key.

### 4.14 `workflow`

**Purpose:** Read/update workflow sibling content or invoke workflow actions.

Exact revision, composition, workflow action service, state transition, retries. No separate workflow persistence model.

### 4.15 `verify`

**Purpose:** Explicit verification — relationship verify, data/directory checks, output postconditions — selected by configuration. Do not use one vague verify to hide unrelated behaviors.

### External actions and intelligence

External actions are **service invocations** (action role) from enrich/workflow/generic service steps with declared side effects — not a separate hidden step kind unless your pack aliases one. Structural intelligence is a service/pipeline pattern: deterministic profiling first, proposal artifacts, optional AI, **no** metadata auto-install, **no** data/link mutation inside the proposal step.

---

## 5. Pipeline patterns

Patterns reuse the same runtime. Each is a graph shape, not a product line.

| Pattern | Typical graph |
|---|---|
| Scheduled knowledge ingestion | `memory-pull` → raw → `map-normalize` → `validate` → `identity-dedupe` → `write-record` → relationship discover/write |
| On-demand context | `memory-pull`(context) → capture → work steps → TTL/discard per Memory policy |
| Raw-only enrichment | External object stays raw; enriches another subject — no auto snapshot |
| Raw-to-snapshot promotion | Explicit map/validate/write — never automatic merely because raw exists |
| Record enrichment | Capture → enrich → validate → exact-revision write |
| Completion | Mapping or service/AI proposes fields → validate → one write |
| Relationship | Discover → write → verify; optional rebuild / stale removal |
| Analysis / decision / narrative | Capture → analyze/decide/narrative → validate → writer |
| Workflow | Read workflow sibling → actions → exact-revision update |
| External-action | Validate prerequisites → idempotent action service → receipt → separate domain/workflow update |
| AI | Capture → AI service → store raw response artifact → validate → persist via ports |
| Structural intelligence | Profile → proposal artifacts → human install outside the step |
| Verification / maintenance | Relationship verify/rebuild, directory reconciliation, metadata validation, artifact cleanup via canonical ports |
| Small / large batch | Manifest + per-item results; DataRef + bounded concurrency + retry failed items |
| Export / report | Paginate internally; durable artifact; avoid unbounded HTTP lists |
| Multi-service | Several services connected through artifacts; clear persistence boundaries |
| Scheduled vs on-demand | Same definition/runtime; different trigger |

---

## 6. Authoring process

1. Define the business/technical outcome (e.g. “PB-2 raw → playbook snapshot + WI-100 links”).
2. Confirm a pipeline is necessary (not a lone mapping/service).
3. Define inputs/outputs and artifact boundaries.
4. Identify mappings and services.
5. Choose step kinds; draw dependencies.
6. Mark mutation/side-effect steps; define idempotency keys.
7. Define retries, timeouts, captured context, batch/atomicity.
8. Validate definition; simulate pure steps.
9. Run in an isolated `sandbox*` scope; inspect graph/ledger/artifacts.
10. Install metadata deliberately; schedule or invoke.

### Step design checklist

Every step needs: one clear responsibility, typed I/O, bounded work, declared side effects, idempotency behavior, timeout, retry classification, useful error codes, artifact policy, observable result.

### Graph design best practices

- Separate computation from persistence.
- Separate relationship discovery from link writes.
- Capture inputs before retry-sensitive work.
- Parallelize only independent branches.
- Avoid hidden service-side orchestration.
- Use DataRef between large steps.
- Keep mutation boundaries obvious.

### Scheduling

Schedule metadata references a pipeline (`scheduleId`, cron, timezone, enabled, input, concurrency). Overlapping-run and missed-run policies follow the final schedule contract. Scheduling is not a second pipeline definition.

### On-demand invocation

Provide input + scope (+ optional run key). Receive `runId`. Wait / poll / cancel via the Capability SDK (or Operate / `/api/pipelines`). Read outputs via artifacts and record references.

**Preferred — `@x12i/memorix-sdk/client`:**

```ts
import { createMemorixClient } from "@x12i/memorix-sdk/client";

const mx = createMemorixClient({
  baseUrl: "http://127.0.0.1:5100",
  orgId: "sandbox7a3c",
  agentIds: ["opx"],
});

const run = await mx.pipelines.start("opx-knowledge-pull", {
  sourceId: "opx-source",
});
const completed = await mx.pipelines.wait(run.runId);
const arts = await mx.pipelines.listArtifacts(run.runId);
```

Raw HTTP (same wire contract):

```http
POST /api/pipelines/start
x-memorix-org-id: sandbox7a3c
x-memorix-agent-ids: opx
Content-Type: application/json

{
 "pipelineId": "opx-knowledge-pull",
 "input": { "sourceId": "opx-source" }
}
```

Also: `GET …/runs/{runId}`, `POST …/cancel`, `POST …/retry-step`, `POST …/resume`, `GET …/artifacts`.
---

## 7. Services inside pipelines

- Pipeline references logical `serviceId`.
- Metadata defines the logical contract.
- Runtime registry resolves handler/endpoint.
- Missing production binding fails closed.
- Stubs require explicit dev mode.
- Large I/O through DataRef.
- Timeouts/retries follow step + service policy.
- External actions require idempotency keys and receipts.

See [Building Services](../../07-services/developers/BOOK.md).

---

## 8. AI pipelines

AI is **optional service execution**, not core pipeline intelligence.

1. Capture exact record revisions, composition, relationship-expanded context, prompt/template fingerprint, model/service binding evidence.
2. Invoke AI service step.
3. Store raw response artifact/hash.
4. Parse and validate structured output.
5. Persist only through canonical ports.
6. Several model attempts may differ; **one** accepted mutation applies.
7. Recorded-response testing for acceptance; air-gapped execution supported.
8. Failure/skip/fallback is explicit policy — never silent fake success.
9. Metadata proposal pipelines never install metadata directly.

Deterministic fixtures only for platform acceptance — **no live AI required**.

---

## 9. Batches, concurrency, and writes

- Per-item batch ledger and partial success.
- Bounded concurrency and backpressure.
- Rate-limited services respect retry backoff.
- Revision conflicts → re-read and retry write with new revision.
- Duplicate delivery → `already_applied` / receipt reuse.
- Relationship and external-action idempotency as above.
- Atomic batch opt-in only; retry failed items only by default.

---

## 10. Operations

| Need | Where |
|---|---|
| Start / retry runs | `/api/pipelines` or Studio Operate |
| Run graph / ledger | Pipeline runtime collections (org-scoped operational DB) |
| Step / attempt inspection | Attempt documents with status, error, item outcomes |
| Artifacts | Artifact store + DataRef |
| Schedules | Design schedules + Operate history |
| Memory diagnostics | Memory pull/quarantine ledgers |
| Relationship diagnostics | `/api/relationships` verify/rebuild |
| AI evidence | Request/response artifacts |

### Operator diagnosis

1. Open failed attempt — read structured `error.code`.
2. Compare captured context artifact vs current Explore data.
3. Fix mapping/service/metadata; reinstall if needed.
4. Retry failed step or failed batch items only.
5. After process restart, confirm resume without redoing succeeded steps.
6. Confirm Explore for **WI-100** / **Alex** / **PB-2**.

### Retention

Keep run evidence needed for audit; clean up expired context artifacts per Memory/policy. Do not delete ledgers that explain production incidents until retention allows.

---

## 11. Errors (catalog)

| Code class | Layer | Retryable? | Safe action |
|---|---|---|---|
| Invalid definition / unknown step / cycle | Validate | No | Fix pack |
| Missing dependency / invalid reference | Validate | No | Fix graph |
| Missing service / port | Startup/run | No | Bind registry / ports |
| Missing prod ledger/artifact store | Startup | No | Configure durable stores |
| Invalid scope / input | Run | No | Fix caller |
| Mapping / validation failure | Step | No | Fix mapping/data |
| Identity conflict | Step | No | Resolve identity |
| Stale revision | Write | No auto | Re-read; new revision |
| Relationship discover/write failure | Step | Often partial | Retry relationship portion |
| Memory / cursor failure | Step | Often yes | Fix source; resume cursor |
| Artifact missing / wrong org | DataRef | No | Restore / fix scope |
| Timeout / cancelled | Attempt | Policy | Retry or accept cancel |
| Retry exhausted | Step | No | Manual intervene |
| Partial batch | Run | Mixed | Retry failed items |
| Invalid AI output | Step | Policy | Repair or fail |
| External action uncertain/failed | Step | Keyed only | Inspect receipt |
| Unsupported atomicity | Validate | No | Disable atomicBatch |
| Schedule error | Scheduler | No | Fix cron/config |

Sanitize all evidence — no secrets, no unrestricted payloads.

---

## 12. Testing

Require:

- Definition/schema and graph/compiler tests
- Pure-step unit tests; service contract tests; port wiring tests
- Production fail-closed tests
- Real Mongo ledger/artifact tests where contracted
- Retry/resume and process-restart tests
- Duplicate-delivery and partial-batch tests
- Atomicity rejection/support tests
- Schedule tests
- AI recorded-response tests
- Complete opx E2E on fresh `sandbox*` with `agentIds: ["opx"]`

Templates and examples must validate against the accepted tree in CI.

---

## 13. Complete opx tutorial

End-to-end non-cyber drill. Use a **fresh** `sandbox*` org every acceptance run.

1. **Define procedure source** in opx metadata (`opx-source`).
2. **Define connector** (Memory collect; `credentialRef` only).
3. **Define knowledge-ingestion pipeline** (`memory-pull` → raw → map → validate → write → relationships).
4. **Pull playbooks**; confirm raw for **PB-2**.
5. **Inspect raw** in Explore / data API (`playbooks-raw`).
6. **Promote** selected playbook snapshot via map/validate/`write-record` — never automatic.
7. **Pull work-item context** for **WI-100** (context mode as configured).
8. **Normalize** employee/contractor data (mapping and/or normalize service).
9. **List People** abstract (employees + contractors including **Alex**).
10. **Materialize assignments** (relationship discover + write).
11. **Create work-item ↔ playbook relationship** (WI-100 ↔ PB-2).
12. **Run enrichment** (priority completion / enrich service).
13. **Produce analysis** (`analyze` + `analysisType`).
14. **Produce decision** (`decide` + `decisionType`).
15. **Generate narrative** (recorded AI adapter acceptable).
16. **Update workflow** sibling with exact revision.
17. **Trigger controlled relationship failure** (e.g. break a definition temporarily).
18. **Retry relationship step only**; confirm records not duplicated.
19. **Restart runtime** during another run.
20. **Resume** without repeating completed work.
21. **Inspect captured context** artifacts vs current data.
22. **Inspect artifacts** (hashes, sizes, step association).
23. **Inspect final records/links** in Explore — four-field links, no copied payloads.
24. **Run scheduled** invocation; confirm schedule history.
25. **Run on-demand** invocation with explicit input; confirm distinct `runId`.

Tutorial companion narrative: [documentation/tutorials/04-memory-and-pipeline.md](../../../documentation/tutorials/04-memory-and-pipeline.md).

---

## 14. Antipatterns and troubleshooting

### Antipatterns

| Antipattern | Prefer |
|---|---|
| Pipeline for a pure rename | Mapping |
| Service that hides persistence | Capture → service → validate → write |
| Auto-promote raw to snapshot | Explicit map/validate/`write-record` |
| Ad-hoc relationship `PUT` | Discover → relationship-write via engine |
| Secrets in pipeline JSON | `credentialRef` on sources/services |
| AI auto-installs metadata | Proposal artifact + human install |
| Global transaction assumption | Explicit partial success; retry failed portion |
| Live AI for opx acceptance | Recorded adapter / fixtures |
| Re-schedule to “fix” resume | Resume from durable ledger |
| Direct Mongo domain writes | Data plane + relationship engine |

### Troubleshooting decision tree

```text
Fails before any step?
├─ Invalid definition / cycle / unknown step → fix pack
├─ Missing service/port/ledger → bind durable stores
└─ Wrong scope → fresh sandbox* + ops

Map/validate fails?
└─ Fix mapping against raw for PB-2 / WI-100

Write stale?
└─ Re-read or new run; do not force overwrite blindly

Green run, empty Explore?
├─ Missing write-record?
└─ Wrong objectType/contentType?

Links missing?
├─ Discover without write?
└─ Verify/rebuild not run?

Partial batch?
└─ Retry failed items only — do not redo succeeded writes

AI flaky in acceptance?
└─ Recorded adapter; inspect request/response artifacts
```

---

## 15. Reference

### Status transitions (summary)

```text
Run: pending → running → succeeded | failed | partial | cancelled
Step: pending → running → succeeded | failed | skipped
Attempt: recorded per try with startedAt / finishedAt
```

### Idempotency matrix (short)

| Step family | Key / precondition |
|---|---|
| Memory / raw | Cursor + content hash |
| write-record / workflow / narrative | `idempotencyKeyExpr` + revision/absent |
| relationship-write | Deterministic relationshipId |
| External action service | Business idempotency key + receipt |
| AI | Captured input; single accepted write |

### Packages

| Package | Role |
|---|---|
| `@x12i/memorix-sdk` | **Developer edge** — typed pipeline client, worker kit, authoring |
| `@x12i/memorix-client` | Canonical HTTP foundation under the SDK |
| `@x12i/memorix-pipeline` | Engine, step kinds, validation |
| `@x12i/memorix-pipeline-runtime` | Org-scoped runs/attempts/artifacts |
| `@x12i/memorix-mapping` | Deterministic map steps |
| `@x12i/memorix-memory` | Pull / raw landing / commitPage |
| `@x12i/memorix-data` | Writer/reader ports |
| `@x12i/memorix-relationships` | Discover/materialize |
| `@x12i/memorix-service` | HTTP API |
| `@x12i/memorix-opx-pack` | Fixtures + acceptance |
### Production-readiness checklist

- [ ] One clear outcome; pipeline justified vs mapping/service alone
- [ ] Valid DAG; mutating steps have idempotency keys
- [ ] Captured context for retry-sensitive / AI steps
- [ ] Prod bindings + durable ledger/artifact store
- [ ] Partial-batch and resume tested on `sandbox*`
- [ ] No secrets in definitions or evidence
- [ ] Explore confirms Alex / WI-100 / PB-2 outcomes

### Glossary

| Term | Meaning |
|---|---|
| Pipeline | Declarative step graph |
| Run | One execution of a pipeline |
| Step | One node in the definition |
| Attempt | One try of a step |
| DataRef | Inline or artifact reference |
| Partial | Explicit incomplete success |
| Pattern | Reusable graph shape on one runtime |

### Next

- [Building Services](../../07-services/developers/BOOK.md)
- [Intelligence](../../10-intelligence/developers/BOOK.md)
- [KnowX](../../12-knowx/developers/BOOK.md)
- Studio twin → [Builders](../builders/BOOK.md)
