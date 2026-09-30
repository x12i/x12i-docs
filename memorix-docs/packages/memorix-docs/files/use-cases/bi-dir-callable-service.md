# Build a bi-directional called service

> **Use case id:** `bi-dir-callable-service`
> **Goal:** Declare memorixAccess (explore|checkpoints|raw), receive CapabilityInvocation with HMAC grant, and call back via @x12i/memorix-sdk/client (fromInvokeContext) — Explore / checkpoints / raw / commitPage during internal multi-step work.
> **Audiences:** developers
> **Tags:** services, client, checkpoints, explore

## Reading path

1. **Building Services** (developers) → chapters: `4-implement-the-handler`, `6-bind-and-deploy`, `7-invoke-from-a-pipeline`
1. **Runtime Data Client** (developers) → chapters: `2-connection-and-scope`
1. **Relationships & Memory** (developers) → chapters: `2-memory-exact-source-landing`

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

## From: Building Services — 6. Bind and deploy

### Registry

`createServiceRegistry` merges (later wins):

1. environment defaults (`ServiceRef[]`),
2. effective metadata services (via `servicesFromMetadata` — pack `id` bridged to `serviceId`),
3. pipeline-local `services[]` on the v2 `PipelineDefinition`.

Pipeline steps may set optional `serviceId`. The registry **resolves identity / endpoint / credentialRef** — it does **not** dispatch to a per-serviceId function. Dispatch remains `stepKind` → `PortHandler`.

`credentialRef` (or `auth.secretRef`) resolves at runtime. Resolved views expose `hasCredential` — never the secret.

### Production versus development

| Production | Development / test |
|---|---|
| Required real `PortHandler` for every used `StepKind` | Explicit stub / recorded adapter |
| Missing `serviceId` binding fails when the step references it | Opt-in only, clearly labeled |
| Durable ledger + artifact store | May use isolated fixtures |
| No fake success | Cannot silently become production default |

Startup fails closed when: required binding missing, handler is a silent stub, durable stores missing, `credentialRef` unresolvable for a required operation, or contracts incompatible.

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

## From: Runtime Data Client — 2. Connection and scope

### Canonical client configuration

Prefer the Capability SDK `@x12i/memorix-sdk/client` (re-exports `@x12i/memorix-client`: Explore, pipelines, Source checkpoints, raw Memory, `commitPage`, and `fromInvokeContext` for called services). The configuration shape is:

```ts
import { createMemorixClient, fromInvokeContext } from "@x12i/memorix-sdk/client";

type MemorixClientConfig = {
 baseUrl: string; // e.g. http://127.0.0.1:5100
 orgId: string; // exactly one — entire org data universe
 agentIds: string[]; // one or more unique ids — effective metadata only
};

const client = createMemorixClient({
  baseUrl: "http://127.0.0.1:5100",
  orgId: "sandbox…",
  agentIds: ["opx"],
});

await client.explore.getContent({
  objectType: "employees",
  contentType: "snapshots",
  id: "E1",
});
await client.checkpoints.list("opx-source");

const run = await client.pipelines.start("knowx-associate", { recordId: "PB-2" });
await client.pipelines.wait(run.runId);

// Called-service path: Memorix injects `memorix` (+ HMAC grant) on invoke
const mx = fromInvokeContext(req.memorix);
await mx.explore.listContent({ objectType: "content", contentType: "knowx", limit: 200 });
// memorixAccess may include "explore" | "checkpoints" | "raw"
// mx.memory.commitPage({ … }) — Model B atomic land + checkpoint
```

HTTP form (every `/api/*` call):

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
x-memorix-invocation-grant: …   # when present from fromInvokeContext
```

Rules:

1. Exactly **one** `orgId` — selects the organization data universe.
2. One or more unique **`agentIds`** — selects **effective metadata** only.
3. Canonical agent ordering is applied by the service; send a stable unique list.
4. There is **no** singular `agentId` in supported APIs — singular headers are rejected (`400`).
5. `agentIds` never filter which organization rows you can read; they do not replace authorization.
6. Deployment authentication (mTLS, gateway tokens, …) is **separate** from Memorix data/metadata scope.
7. Callback clients: server-issued **grant** enforces `memorixAccess`; mutating `access[]` cannot escalate privileges.

### Where scope is supplied

| Channel | Role |
|---|---|
| HTTP headers | Canonical for service callers |
| SDK client config | Maps to the same headers / scope object |
| Query / body | Must not invent a *different* scope semantics per route |

There is **one** scope rule for the platform: org selects data universe; agents select effective metadata. Studio’s scope bar sets the same pair.

### Example — configure then probe OpenAPI

```bash
ORG=sandboxabc123
AGENTS=ops
BASE=http://127.0.0.1:5100

curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/openapi.json" | head
```

```ts
const client = {
 baseUrl: process.env.MEMORIX_BASE_URL!,
 orgId: "sandboxabc123",
 agentIds: ["opx"],
};

function scopeHeaders(c: typeof client): HeadersInit {
 return {
 "x-memorix-org-id": c.orgId,
 "x-memorix-agent-ids": c.agentIds.join(","),
 };
}
```

### Process debug vs product API

| Surface | Purpose | Client installs kits? |
|---|---|---|
| `/api/*` (OpenAPI) | Product contract — data, metadata, Memory, pipelines, … | N/A — call HTTP |
| `GET /health` | Process liveness (local stack) | **No** — do not install `@x12i/core-service` / ports kits |
| `GET /_live` | In-process request rings for the bound service | **No** — debug only; not a domain API |

Local URLs and the Memorix zone (**5100–5119**) are oriented in [Platform Overview](../../00-platform-overview/developers/BOOK.md). Authors of **new HTTP processes** (workers Memorix invokes) follow HTTP compliance in [Building Services](../../07-services/developers/BOOK.md). Remote data clients only need `baseUrl` + scope headers.

### Antipatterns

- Omitting agent headers and hoping defaults apply.
- Sending `agentId` (singular) “because Studio used to.”
- Using `agentIds` as a substitute for per-record ACL.
- Pointing a host app at Mongo “just for reads.”
- Treating `/_live` or `/health` as substitutes for `/api/data` or `/api/data-journey`.

---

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

## Also see

- **Building Pipelines** (`08-pipelines`) — Pipeline definition, step kinds, AI fail-closed, operations, and the complete opx tutorial.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
