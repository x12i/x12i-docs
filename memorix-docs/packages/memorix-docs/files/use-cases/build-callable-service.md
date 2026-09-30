# Build a service Memorix pipelines invoke

> **Use case id:** `build-callable-service`
> **Goal:** Decide you need a service, define it, implement handlers, bind, and invoke from a step.
> **Audiences:** developers
> **Tags:** services, pipelines

## Reading path

1. **Building Services** (developers) → chapters: `1-do-i-need-a-service`, `2-one-model-roles-catalog`, `3-define-the-service`, `4-implement-the-handler`, `7-invoke-from-a-pipeline`

## From: Building Services — 1. Do I need a service?

### Decision guide

| Prefer | When |
|---|---|
| **Mapping** (`@x12i/memorix-mapping`) | Pure deterministic field transform; no I/O; expressible in the shared AST |
| **Memory** (`@x12i/memorix-memory`) | External source material must land exact raw first (`*-raw`) |
| **Relationship metadata** | Connecting different `recordId`s with deterministic rules/operators |
| **Composition** | Same `recordId`, different content types (siblings) |
| **Pipeline** | Ordered, scheduled, retryable, multi-step work with run evidence |
| **Service** | Custom code, remote I/O, specialized compute, reusable external action, or model execution |

### Decision tree

```text
Is it a pure deterministic field transformation?
├─ Yes → mapping (@x12i/memorix-mapping)
└─ No

Is it external source material that must land raw?
├─ Yes → Memory source + connector (collect role)
└─ No

Is it connecting different recordIds?
├─ Expressible by metadata rules → relationship engine
├─ Needs custom resolution → resolver service + relationship engine
└─ Same recordId → composition (siblings), not a relationship service

Is it several ordered / retryable operations?
├─ Yes → pipeline (may invoke services as steps)
└─ No

Does it require custom computation, I/O, or AI?
└─ Service
```

See also [diagrams/decision-tree.md](../diagrams/decision-tree.md).

### Things that are not services

Object types, content types, mappings, abstract bindings, relationship definitions, schedules, pipelines, workflow content, the record writer/reader, the relationship store, the artifact store, and the metadata catalog are **platform surfaces**. A service may *use* them through canonical contracts; it must not reimplement them.

---

## From: Building Services — 2. One model — roles catalog

Service “types” are **roles** (capabilities) on one model. A single service declares one or more capabilities; pipelines and operators still see one `serviceId`.

| Role | Capability examples | Purpose |
|---|---|---|
| **Collect** | `collect`, `connector`, `source-pull` | Read material from an external source for Memory |
| **Enrich** | `enrich`, `normalize`, `completion`, `lookup` | Compute or fetch additional information for an existing subject |
| **Resolve** | `resolve`, `identity`, `dedupe`, `relationship-candidates` | Produce identity or relationship *candidates* — engine writes links |
| **Action** | `action`, `notify`, `external-command`, `workflow-action` | Deliberate external side effect with idempotency |
| **AI job** | `ai`, `extract`, `classify`, `summarize`, `narrative`, `analyze` | Model call behind the single AI adapter |

Ops-pack examples use capabilities such as `normalize` and `completion` on services `opx-normalize` and `opx-completion` — same model, different roles.

### Side-effect classifications

| Classification | Retry safe? | Idempotency key | Typical evidence |
|---|---|---|---|
| Pure / read-only | Yes | Optional | Input/output hashes |
| External read | Usually yes | Recommended | Source receipt, cursor |
| Deterministic computation | Yes | Optional | Output artifact |
| Platform draft producer | Yes (draft only) | Recommended | Draft + validation result |
| External action | Only with key | **Mandatory** | External receipt |
| AI / model call | Re-callable; output may differ | Capture input; one accepted write | Request/response artifacts |

---

## From: Building Services — 3. Define the service

### Metadata shape

Exact logical contract (`ServiceDefinition` in `@x12i/memorix-metadata`):

```ts
type ServiceRole = "agent" | "connector";

type ServiceIoPort = {
  id: string;
  /** Required on subject-data ports for agent services. */
  abstractType?: string;
  path?: string;
  /** Non-subject control port (cursors, triggerReason, …). */
  control?: boolean;
  /** Must not be memorix-record/* on agent services. */
  schemaRef?: string;
  description?: string;
};

type ServiceInvocation = {
  kind: "http" | "worker" | "internal";
  operation?: string;
};

type ServiceDefinition = {
  id: string;
  name: string;
  description?: string;
  /** Default `agent`. Use `connector` only for pull/promote workers. */
  role?: ServiceRole;
  capabilities: string[];
  inputs?: ServiceIoPort[];
  outputs?: ServiceIoPort[];
  invocation?: ServiceInvocation;
  memorixAccess?: Array<"explore" | "checkpoints" | "raw">; // raw → connector role only
};
```

**Hard rule:** agent services speak **only abstracts**. Subject ports declare `abstractType` (+ optional `path`). Never put `objectType` or `memorix-record/{contentType}` on the contract. Runtime may resolve abstracts → concrete members (`listAbstract` / `patchAbstract`). Connector-adjacent pull/promote workers use `role: "connector"` and may use `memorixAccess: ["raw", …]`.

Example — enrich WorkItems with a priority scorer:

```json
{
  "id": "opx-enrich-priority",
  "name": "Enrich work-item priority",
  "role": "agent",
  "capabilities": ["enrich"],
  "inputs": [
    { "id": "snapshot", "abstractType": "WorkItems", "path": "snapshots" }
  ],
  "outputs": [
    { "id": "patch-plan", "abstractType": "WorkItems", "path": "snapshots" }
  ],
  "invocation": { "kind": "worker", "operation": "enrich-priority" }
}
```

### Identity rules

- Stable `id` is the logical name pipelines reference (`serviceId`).
- Agent ownership and inheritance follow the same multi-agent resolution as other kinds.
- Child agents may replace a service definition; unrelated agents must not silently collide.
- Service ID is **not** an endpoint URL.
- Metadata has no mutable runtime state; build/version belongs in run evidence.

### Input contract

Prefer references over copying large records into pipeline definitions or ledgers:

| Form | Use when |
|---|---|
| Small inline JSON / control port | Tiny control values (`control: true`) |
| DataRef / artifact | Large payloads, batches, model responses |
| **Abstract projection reference** | Agent subject data — `abstractType` (+ path); runtime resolves to members |
| Captured context reference | Exact revision frozen for the run |
| Source / pull reference | Memory / connector-role workers only |
| Relationship definition reference | Resolver / discovery helpers (abstract endpoints) |
| Batch reference | Per-item manifests |

Concrete `(objectType, contentType, recordId)` addressing is a **runtime resolution detail** after abstract ports — not the authored service contract.

Every input is schema-validated. Prefer captured revisions for retry-sensitive work.

### Output contract

| Form | Meaning |
|---|---|
| Inline result | Small structured result |
| Artifact / DataRef | Large or binary output |
| Record draft / patch plan | Candidate content — **not** yet stored |
| Validation / mapping result | Structured issues |
| Relationship candidate result | Candidates for the relationship engine |
| Analysis / decision / narrative draft | Sibling content drafts with discriminators |
| External-action receipt | Proof of side effect |
| Diagnostics / metrics | Operational only |
| Retryable / non-retryable error | Machine-readable codes |

A service output is **not** automatically persisted as subject content. The pipeline validates and persists through canonical ports.

Forbidden in metadata: secret values, deployment URLs as identity, fake “always succeed” stubs presented as production contracts.

---

## From: Building Services — 4. Implement the handler

### Lifecycle

1. Identify the capability.
2. Confirm it should be a service (decision guide).
3. Select roles / capabilities.
4. Define input/output schemas in pack metadata (`ServiceDefinition`).
5. Declare side effects and errors.
6. Implement a **`PortHandler`** for the canonical pipeline **`StepKind`** that will run the work (usually `enrich` / `analyze` / `decide` / `narrative`).
7. Register a runtime **`ServiceRef`** (`serviceId` + `kind`) — from pack bridge, pipeline `services[]`, or env defaults.
8. Add service metadata to the agent pack (`opx`) as `services[]` with pack field `id`.
9. Reference it from a pipeline step: `stepKind` selects the handler; optional `serviceId` must resolve in the registry.
10. Validate / install metadata.
11. Run conformance tests.
12. Deploy; execute through the pipeline; observe runs / attempts / artifacts.

### Real invocation contract (pipeline v2)

Handlers are **not** free-standing “service handlers.” They are **step-kind port handlers**:

```ts
type StepKind =
 | "memory-pull" | "persist-raw" | "map-normalize" | "validate"
 | "identity-dedupe" | "write-record" | "relationship-discover"
 | "relationship-write" | "compose" | "verify" | "workflow"
 | "enrich" | "analyze" | "decide" | "narrative";

type StepExecutionRequest = {
 scope: { orgId: string; agentIds: string[] };
 runId: string;
 stepId: string;
 attempt: number;
 stepType: StepKind;
 idempotencyKey?: string;
 deadline?: string;
 inputs: Record<string, unknown>;
 capturedContextRef?: /* DataRef */;
 config?: unknown; // from step.portConfig
};

type StepExecutionResult = {
 status: "succeeded" | "failed" | "partial";
 output?: unknown;
 itemOutcomes?: /* BatchItemOutcome[] */;
 diagnostics?: Record<string, unknown>;
 mutationRefs?: unknown[];
 retryable?: boolean; // failed + retryable ≈ safe to attempt again
 error?: { code: string; message: string };
};

type PortHandler = (req: StepExecutionRequest) => Promise<StepExecutionResult>;
```

Package: `@x12i/memorix-pipeline` (`createLivePortRegistry`, `createPortInvoker`, `createServiceRegistry`).

**Critical:** `serviceId` on a step does **not** select which function runs. Execution is always:

```text
step.stepKind → PortRegistry[stepKind] → PortHandler(req)
```

If `step.serviceId` is set, the runtime **resolves** that id in the service registry (fail closed if missing), then still invokes the **stepKind** port.

Do not invent private Mongo handles. Use the adapters the live port registry already wires (`@x12i/memorix-data`, relationships, Memory).

### Result contract

Every result is machine-readable — callers must not parse free-text messages:

| `status` | Meaning |
|---|---|
| `succeeded` | Full success |
| `partial` | Batch: some items ok (`itemOutcomes`) |
| `failed` | Failure — set `retryable: true` when safe to attempt again; omit or `false` when terminal |

Timeouts, cancellations, and skips are expressed as `failed` (+ diagnostics / error codes) or by the pipeline runtime — there is no separate port-status enum for `timed_out` / `cancelled` / `skipped`.

### Pack definition versus runtime binding

| Layer | Shape | Role |
|---|---|---|
| Pack metadata | `ServiceDefinition`: `{ id, name, capabilities, inputs?, outputs?, invocation? }` | Declarative catalog (`services[]` in agent pack) |
| Runtime registry | `ServiceRef`: `{ serviceId, kind, endpoint?, credentialRef?, … }` | Deploy binding |
| Bridge | `servicesFromMetadata` | Maps pack `id` → `serviceId`, `invocation.kind` → `kind` (default `internal`) |

```ts
// Pack (opx-pack metadata/services.json)
{ id: "opx-enrich-priority", capabilities: ["enrich"], invocation: { kind: "worker" } }

// Runtime after bridge
{ serviceId: "opx-enrich-priority", kind: "worker", capabilities: ["enrich"] }
```

### In-process versus remote

| | In-process | Remote |
|---|---|---|
| Use when | Trusted, low-latency, deterministic platform code | Separate process, vendor API, isolation |
| Binding | Live `PortHandler` on the step kind + `ServiceRef` | `ServiceRef.endpoint` + HTTP worker process |
| Credentials | `credentialRef` → runtime vault | Same — never in metadata |
| Large I/O | DataRef / artifacts | Same |
| Failure | Process-local errors → attempt ledger | Unavailable → `failed` + `retryable`; missing binding → fail closed in prod |

Helper `createServiceInvokePorts().invokeRemote` POSTs a versioned **`CapabilityInvocation`** envelope (`memorix-capability/1`) to `endpoint` — carrying scope, service/operation identity, inputs, attempt / idempotency / deadline, and optional `memorix` callback context — and expects HTTP 200 + JSON. It is **not** a first-class `StepKind` — wire it from a custom `enrich`/`analyze`/… port when you need remote dispatch.

**Product path:** implement remote workers with `@x12i/memorix-sdk/worker` (`defineCapability` + `createMemorixWorker`), which sits on `@x12i/core-service` for health/live compliance.

### Bi-directional called services

A called service **may** run an **internal multi-step** flow (fetch → decide → fetch more → return). It still must not own platform scheduling, retries, or subject persistence — return drafts/pages; Memory/pipeline ports land/write.

When the service declares `memorixAccess` (`explore`, `checkpoints`, and/or `raw`), Memorix injects a callback context **plus a server-issued HMAC grant**. Access is enforced server-side; mutating the `access` array cannot escalate privileges.

```ts
memorix: {
  baseUrl: string;
  orgId: string;
  agentIds: string[];
  runId?: string;
  stepId?: string;
  access: Array<"explore" | "checkpoints" | "raw">;
  grant?: string;
}
```

Prefer `@x12i/memorix-sdk/client` (re-exports `@x12i/memorix-client`):

```ts
import { fromInvokeContext } from "@x12i/memorix-sdk/client";

const mx = fromInvokeContext(request.memorix);
const existing = await mx.explore.listContent({
  objectType: "knowx",
  contentType: "knowx",
  limit: 200,
});
await mx.checkpoints.list("knowx-source");
```

Allowed Memorix surfaces for called services: **Explore** (`/api/data/*`), **Source checkpoints**, **raw read** (`/api/memory/raw`), **`commitPage`** (atomic land + checkpoint). Forbidden: Mongo, inventing scope, writing snapshots outside pipeline/Memory ports, and **`POST /api/memory/pull`** (operator-only — invocation grants are rejected).
Production rejects missing bindings and silent stub handlers. Development stubs require **explicit** opt-in (`mode: "dev"` + `allowStubPorts: true`) and clear labeling.

---

## From: Building Services — 7. Invoke from a pipeline

Preferred split:

```text
read / capture
 → StepKind port (enrich / analyze / …) [optional serviceId resolve]
 → validate result
 → write-record or relationship-write
```

Avoid a service that hides computation and persistence in one opaque call. External-action services are the exception — the side effect is their declared purpose.

### Adding a service to a pipeline (opx recipe)

1. Add `services[]` entry to the agent pack (`id`, `capabilities`, `invocation`) — see `memorix-opx-pack/metadata/services.json` (`opx-enrich-priority`).
2. Install / resolve effective metadata for `sandbox*` + `agentIds: ["opx"]`.
3. Bridge pack services → `ServiceRef`s (`servicesFromMetadata`) when constructing the pipeline runtime.
4. Implement or override the **`enrich`** (or other) live port so the handler returns a **draft / patch plan**, not a silent Mongo write.
5. Author a v2 pipeline step:
 ```ts
 {
 stepId: "enrich",
 stepKind: "enrich", // selects PortHandler
 serviceId: "opx-enrich-priority", // must resolve in registry
 portConfig: { /* optional */ },
 }
 ```
 Pack authoring may use the same `serviceId` with kind `enrich` (see `opx-enrich-priority` pipeline in opx-pack). Pack kinds are not always identical to v2 `StepKind` — the platform compile/bind path must produce a valid v2 definition.
6. Add a separate mutation step (`write-record` / `relationship-write`) that applies the draft with revision preconditions.
7. Start the run; inspect `/api/pipelines` attempts and artifacts (or Studio Operate).

There is **no** v2 `StepKind` named `invoke-service`. Older pack sketches that used `kind: "invoke-service"` are not executable until rewritten to a canonical step kind.

### Partial batches

- Per-item input and per-item success/failure.
- Retry only failed items.
- No false global atomicity unless a port explicitly declares atomic batch support.
- Output artifact holds the partial manifest.

### Retry matrix (summary)

| Kind | Repeat same invocation? |
|---|---|
| Pure calculation | Yes |
| External read | Yes (watch rate limits / cursors) |
| Enrichment draft | Yes; one accepted write |
| AI call | Yes; outputs may differ; capture input; one accepted mutation |
| External action | Only with idempotency key + receipt reuse |
| Relationship candidates | Yes; engine write remains idempotent |
| Artifact processing | Yes if content-addressed |

---

## Also see

- **Building Pipelines** (`08-pipelines`) — Pipeline definition, step kinds, AI fail-closed, operations, and the complete opx tutorial.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
