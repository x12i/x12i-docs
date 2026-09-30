# Ingest an external system on a schedule

> **Use case id:** `memory-hourly-ingest`
> **Goal:** Land exact provider payloads in Memory, then map/write via pipeline.
> **Audiences:** developers
> **Tags:** memory, ingest, pipelines

## Reading path

1. **Relationships & Memory** (developers) → chapters: `2-memory-exact-source-landing`
1. **Building Pipelines** (developers) → chapters: `1-pipeline-definition`, `13-complete-opx-tutorial`
1. **Data Access Patterns** (developers) → chapters: `13-memory-as-the-preferred-ingestion-mechanism`

## From: Relationships & Memory — 2. Memory — exact source landing

**Package:** `@x12i/memorix-memory` 
**HTTP:** `/api/memory`

Memory is a **collector**, not a promoter. It pulls from declared sources and lands **exact** provider payloads as `<objectType>-raw` through `@x12i/memorix-data`.

### Knowledge vs context

| Mode | Retention | Landing | Typical use |
|---|---|---|---|
| `knowledge` | Persistent; content-hash dedup | `<objectType>-raw` | Employees, work-items, playbooks from opx-source |
| `context` | Work-scoped TTL / discard | `<objectType>-raw` | Short-lived work-item context pulls |

Both modes land **raw**. Promotion to snapshots (or other subject content) is a **pipeline** concern, not Memory.

### Boundaries (non-goals)

Memory:

- Is **read-only** toward sources (connectors do not mutate the provider).
- Accepts secrets via **`credentialRef` only** — never raw secrets in request bodies.
- **Stops at raw handoff** — no promote, no analysis, no relationship discovery inside Memory.
- Writes operational ledgers in `{orgId}_operational`:
 - `memory-pull-runs`
 - `memory-pull-cursors` (source checkpoints)
 - `memory-quarantine`

### Source checkpoints

For every **organization × source × object type × route**, Memorix stores the position reached in the external source during the last successful pull.

| Method | When |
|--------|------|
| `cursor` | Provider-issued continue token |
| `watermark` | Last timestamp / version / sequence / ID |
| `fullScanHash` | No incremental API — re-read all; content-hash dedup |

Rules:

- Declared on the route (`checkpoint.method`); runtime state is per-org.
- Advance only after corresponding raw is stored successfully.
- After failure, resume from the last committed checkpoint.
- Manual and scheduled pulls share the same checkpoint.
- Reset clears the position — the next pull starts from the beginning.
- Studio Operate → **Memory pulls** shows knowledge routes, checkpoints (plus separate **context** checkpoint rows keyed by workRef), manual/automatic pulls, history, and quarantine (`Saved` / `Fingerprints saved` / `Not established`).
- Automatic pulls use an org-scoped Memory schedule (interval minutes/hours/days) that runs the collector only — not a pipeline.

HTTP (narrow API for Studio + called services):

| Method | Path |
|--------|------|
| GET | `/api/memory/sources/{sourceId}/connection` |
| GET | `/api/memory/sources/{sourceId}/checkpoints` |
| PUT | `/api/memory/sources/{sourceId}/checkpoints` |
| POST | `/api/memory/sources/{sourceId}/checkpoints/reset` |
| POST | `/api/memory/sources/{sourceId}/commit-page` |

`POST /api/memory/pull` is **operator-only** (rejected when an invocation grant is present).

SDK: `@x12i/memorix-sdk/client` → `client.checkpoints.*`, `client.memory.commitPage`, `client.memory.getConnection`. `@x12i/memorix-client` remains the HTTP foundation underneath. Standalone `checkpoints.put` is administrative — not proof that raw landed.

```mermaid
flowchart LR
 Src[opx-source] -->|credentialRef| Pull[Memory pull]
 Pull --> Raw["*-raw via memorix-data"]
 Pull --> Ledger[operational ledgers]
 Raw --> Pipeline[Pipelines consume]
```

### Source declaration (opx pack)

Conceptual source shape:

```json
{
 "id": "opx-source",
 "name": "Ops fixture source",
 "kind": "rest",
 "defaultBaseUrl": "http://127.0.0.1:5102",
 "credentialRef": "opx-source-local",
 "endpoints": [
 "/employees",
 "/contractors",
 "/work-items",
 "/activity-events",
 "/playbooks",
 "/work-items/:id/context"
 ]
}
```

Studio Design / Operate surfaces sources and pulls:

![Sources / Memory](../screenshots/03-sources-memory.png)

### credentialRef

| Do | Do not |
|---|---|
| Reference a configured credential id (`opx-source-local`) | Paste API keys into pull bodies |
| Rotate credentials in the secret store | Embed secrets in metadata packs checked into git |
| Fail closed when the ref is missing | Fall back to “temporary plaintext for debugging” in shared orgs |

### Raw landing example

After a knowledge pull for employees, expect content addressed roughly as:

```text
objectType: employees
contentType: raw
recordId: <stable subject id from source mapping, e.g. alex’s id>
data: { …exact provider payload fields per mapping… }
```

The **exact** bytes (or canonical structured raw) matter later for provenance (`docHash` in KnowX) and for proving what arrived.

### Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Pull rejected for secrets | Raw secret in body | Use `credentialRef` only |
| Quarantine entries | Mapping / identity failure on land | Fix source mapping; retry pull |
| No `*-raw` after “success” | Wrong org/agent scope | Confirm `sandbox*` + `opx` |
| Expecting snapshots from Memory | Misunderstood boundary | Run the promote pipeline |

### Tutorial-shaped flow

See [documentation/tutorials/04-memory-and-pipeline.md](../../../documentation/tutorials/04-memory-and-pipeline.md):

```text
Source → /api/memory → *-raw → /api/pipelines → snapshots → /api/data
```

---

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

## From: Data Access Patterns — 13. Memory as the preferred ingestion mechanism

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

## Also see

- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.
- **Connector Framework** (`15-connector-framework`) — Author provider connectors with memorix-connector/1 — streams, workflows, collectStream, Credorix credentials, and APS certification.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
