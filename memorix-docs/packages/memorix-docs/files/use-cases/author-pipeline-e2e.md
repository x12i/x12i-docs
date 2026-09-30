# Author and run a pipeline end-to-end

> **Use case id:** `author-pipeline-e2e`
> **Goal:** Define steps, execute under sandbox*, and observe runs/artifacts.
> **Audiences:** developers
> **Tags:** pipelines, opx

## Reading path

1. **Building Pipelines** (developers) → chapters: `1-pipeline-definition`, `2-execution-model`, `4-step-types-one-by-one`, `13-complete-opx-tutorial`

## From: Building Pipelines — 1. Pipeline definition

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

## From: Building Pipelines — 2. Execution model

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

## From: Building Pipelines — 4. Step types, one by one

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

## From: Building Pipelines — 13. Complete opx tutorial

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

## Also see

- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.
- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
