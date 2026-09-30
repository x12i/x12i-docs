# Building Memorix Services — Developers

**Audience:** Service, connector, pipeline, agent-package, and AI-job developers. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-metadata`, `@x12i/memorix-pipeline`, `@x12i/memorix-pipeline-runtime`, `@x12i/memorix-mapping`, `@x12i/memorix-memory`, `@x12i/memorix-data`, `@x12i/memorix-service`, `@x12i/memorix-opx-pack`, `@x12i/core-service`, `@x12i/ports-manager`, `@x12i/api-live-view`. 
**Prerequisites:** [Platform overview](../../00-platform-overview/developers/BOOK.md) · [Format](../../01-format-for-dummies/developers/BOOK.md) · [Metadata & mappings](../../05-metadata-agents-abstracts/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation for the Memorix service model. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — one service model, roles as capabilities.
2. Use the **decision guide** before writing code; most “service” requests are mappings, Memory, relationships, or pipelines.
3. Work **define → implement → bind → invoke → operate** in order.
4. Remember services are **side B** in the authoring order (vocabulary → services → pipeline) — see [Getting started — three sides](../../14-getting-started-and-tutorials/developers/BOOK.md).
5. Labels used throughout:
 - **Stored** — subject content or relationship links
 - **Virtual / calculated** — composition, abstracts, expansions
 - **Operational** — runs, attempts, artifacts, receipts (not ordinary subject content)
6. Every example uses a fresh `sandbox*` org, agent `opx`, and subjects **Alex**, **WI-100**, **PB-2**.

---

## The central mental model

A Memorix service is a **named capability** that performs one logical operation for a pipeline or platform workflow.

> **Services perform capabilities. Pipelines orchestrate them. Canonical ports persist their results. Metadata describes them. Deployment binds them. Operational ledgers explain what happened.**

A service may:

- pull external data (read-only toward the source),
- call an external system,
- validate or calculate,
- enrich existing subjects,
- produce relationship candidates,
- analyze, recommend, narrate, or complete fields,
- perform an external action,
- execute an AI job through the single model adapter.

A service does **not** own orchestration, scheduling, retries, persistence, metadata installation, relationship storage, or Mongo access. Those belong to pipeline runtime, Memory, the data plane, the relationship engine, and metadata runtime.

### One service model

There is one declarative `services` metadata kind. Roles such as collect, enrich, resolve, action, and AI are **classifications** — not separate product frameworks.

Every service uses:

| Shared surface | Role |
|---|---|
| One logical definition | Agent metadata (`services[]` with pack field `id`) |
| One registry | `ServiceRef` resolve (`serviceId`) — binding only |
| One invocation contract | `PortHandler(StepExecutionRequest)` on a `StepKind` |
| One pipeline runtime | `@x12i/memorix-pipeline` + runtime ledger |
| One artifact / DataRef model | Large payloads leave the ledger |
| One scope model | `{ orgId, agentIds[] }` unchanged |

### Logical definition versus deployment

**Service metadata** (stable, installable):

- `id`, `name`, `description`
- `capabilities[]` (roles)
- logical `inputs` / `outputs` (`schemaRef`)
- `invocation` (`kind`: `http` | `worker` | `internal`, optional `operation`)

**Runtime / deployment** (environment-specific, never in Catalox secrets):

- endpoint or in-process handler
- `credentialRef` resolution
- timeout, concurrency, build identity
- health / readiness

Secrets, URLs, and deployment state do **not** belong in agent metadata. Metadata names a logical service; the registry binds it.

### Scope

Every invocation receives:

```ts
{
 orgId: string; // complete organization data universe — e.g. sandbox7a3c
 agentIds: string[]; // effective metadata — e.g. ["opx"]
}
```

- `orgId` selects the data universe.
- `agentIds[]` selects effective metadata; it does **not** filter organization data.
- A service must not invent its own scope interpretation.
- Pass scope unchanged to canonical ports (`@x12i/memorix-data`, relationships, Memory).

HTTP equivalent:

```http
x-memorix-org-id: sandbox7a3c
x-memorix-agent-ids: opx
```

Studio mirrors the same catalog and binding story:

![Services in Design](../screenshots/placeholder-services-design.png)

![Service step in a pipeline](../screenshots/placeholder-service-in-pipeline.png)

Decision tree (compact): [diagrams/decision-tree.md](../diagrams/decision-tree.md).

---

## 1. Do I need a service?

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

## 2. One model — roles catalog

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

## 3. Define the service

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

## 4. Implement the handler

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

## 5. Roles, one by one

Each role below uses the same structure: purpose, when, inputs/outputs, rules, anti-patterns, opx example.

### 5.1 Collect (source / connector)

**Purpose:** Read material from an external source for Memory.

**Rules:**

- External direction is read-only.
- Scheduled or on-demand pull; cursor / pagination supported.
- Credentials only via `credentialRef`.
- Exact provider payload preserved; every accepted item lands `<objectType>-raw`.
- Malformed items quarantine; failures do not block later scheduled pulls.

**Must not:** write back to the source, write snapshots directly, enrich/analyze, create relationships, bypass Memory, decorate raw `.data`.

**OpX example:** Pull playbooks from localhost `opx-source` into `sandbox7a3c`; land `playbooks-raw` for **PB-2**.

### 5.2 Enrich (lookup, normalize, completion)

**Purpose:** Generate additional information for an existing subject, or convert complex input into a draft when mapping alone is insufficient.

**Preferred flow:**

```text
capture input revision
 → invoke enrich service
 → validate output (patch plan / draft)
 → write-record through canonical writer
 → handle stale conflicts
```

**Two lookup cases:**

| Case | Behavior |
|---|---|
| External source material | Preserve and land raw first; pipeline relates/enriches explicitly |
| Transient computational lookup | Return operational artifact/result; pipeline decides persistence |

**Must not:** silently mutate the subject, open Mongo, bypass revision preconditions.

**OpX example:** Enrich **WI-100** snapshot with a scored priority; apply exact-revision patch.

Use **mapping** for deterministic completion. Use a service when completion needs external lookup, custom computation, or AI.

### 5.3 Resolve (identity, dedupe, relationship candidates)

**Purpose:** Resolve external identities or produce relationship candidates when metadata operators are insufficient.

**Output:** `resolved` | `ambiguous` | `unresolved` + candidate `recordId`s + diagnostics.

**Must not:** invent `recordId`s silently, merge subjects, mutate the record directory, write links, write root `associated*`, copy target payloads.

Only the relationship engine creates deterministic relationship IDs, routes storage, and writes four-field links.

**OpX example:** People union (employees + contractors including **Alex**) produces assignment candidates for **WI-100**; engine materializes links.

Distinguish:

- Exact content dedup → Memory content hashing
- Exact identity enforcement → record directory
- Semantic duplicate suggestion → service candidates until an explicit merge workflow

### 5.4 Action (external command, notification, workflow action)

**Purpose:** Deliberate external side effect (notify, open ticket, approved remote command).

**Requirements:** explicit side-effect declaration, **idempotency key**, timeout, retry policy, duplicate-delivery handling, external receipt, sanitized evidence, optional compensation.

At-least-once pipeline execution must not cause duplicate external actions.

Notification is an action subtype: recipients, template input, delivery result, sensitive-data handling. Do not store delivery state on subject records unless modeled as domain content.

Workflow content remains ordinary V2 sibling content. The action service performs the effect; it does not invent a separate workflow persistence model.

**OpX example:** Approved action on **WI-100** posts to an ops ticket system once; retries reuse the same idempotency key and return the same receipt.

### 5.5 AI job

An AI job is a service invocation whose implementation calls a model through the **single** AI/model adapter. It still uses service metadata, pipeline steps, captured inputs, durable ledgers, DataRefs, structured outputs, validation, and retries.

AI is never inserted into the deterministic data/relationship runtime.

Categories: extraction, classification, completion, enrichment, summarization, narrative, analysis, recommendation, identity/relationship *candidates*, structural-intelligence proposals.

**Pipeline flow for untrusted model output:**

1. Receive raw model response.
2. Store response artifact / hash.
3. Parse structured result.
4. Validate schema + business/metadata constraints.
5. Reject or repair per explicit policy.
6. Create draft / patch plan.
7. Persist through canonical writer only if allowed.

Never allow a model to emit a Mongo update or arbitrary internal API call.

AI may suggest relationship definitions or candidate pairs as operational evidence. AI may **not** write arbitrary links, bypass the relationship engine, or install metadata. Only human/operator metadata workflows approve, install, and publish.

**Reproducibility captures:** exact input revisions, relationship-expanded context, prompt/template fingerprint, model/provider/build id, service build id, request/response hashes, attempt identity. Do not store this provenance on relationship links.

**Air-gapped:** runtime without AI credentials; optional skip/fail policies; recorded-response adapters for tests; production fails clearly when a required AI binding is absent — no fake production AI fallback.

**OpX example:** Narrative AI for **WI-100** using captured snapshot + PB-2 link context; acceptance uses recorded adapter from `memorix-opx-pack` (no live AI required).

---

## 6. Bind and deploy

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

## 7. Invoke from a pipeline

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

## 8. Data access — may and must-not

### May

Read through canonical data ports:

- exact content,
- bounded list / query,
- composition,
- abstract view,
- relationship expansion,
- captured context.

Write **drafts / plans** as service results. Canonical pipeline mutation steps use:

- writer `add` / `upsert` / `patch` / `replace` / `remove`,
- abstract reverse patch,
- relationship engine materialization.

Every write retains revision / precondition behavior.

### Must not

- Direct Mongo domain writes
- Ad-hoc relationship link mutation (product `PUT`/`DELETE` of links → rejected)
- Auto-install intelligence / metadata proposals
- Embed raw secrets in Memory, records, run evidence, artifacts, errors, logs, or client responses
- Create duplicate subjects merely to attach generated content
- Bypass Memory for provider source material

### External payload rule

| Material | Destination |
|---|---|
| Provider / source material | Memory raw first; exact `.data` |
| Generated computational output | Artifact or derived-content draft |
| External enrichment that is source material | Do not disguise as an internally generated snapshot |

Same `recordId` → sibling content / composition. Different `recordId`s → relationship.

---

## 9. Secrets, validation, reliability

### Credential references

Service metadata and Memory configs carry `credentialRef` only. Runtime resolves credentials outside Catalox and never places them in metadata, records, run evidence, artifacts, errors, logs, or client responses.

```http
POST /api/memory/pull
x-memorix-org-id: sandbox7a3c
x-memorix-agent-ids: opx
Content-Type: application/json

{
 "sourceId": "opx-source",
 "credentialRef": "secret://opx-source"
}
```

### Validation

Schema validation, maximum sizes, path safety, content types, artifact type/hash, scope validation, unknown fields, structured error codes.

### Timeouts and cancellation

Deadline propagation, cancellation signal, cleanup, remote cancellation limits, cancelled attempt status, and honest uncertainty when an external side effect may already have occurred.

### Idempotency declaration

For every service declare: supported?, key shape, duplicate behavior, result reuse, side-effect receipt handling.

Recommended key material: `(orgId, pipelineId, stepId, subjectRecordId, inputRevision)` or an explicit business key for external actions.

### Error catalog (codes to handle)

| Code class | Retryable? | Operator action |
|---|---|---|
| Configuration / missing binding | No | Fix pack / registry; redeploy |
| Invalid input / validation | No | Fix caller or mapping |
| Dependency unavailable | Yes | Wait / retry; check health |
| Timeout | Often yes | Inspect attempt; raise timeout or fix hang |
| Retryable external failure | Yes | Automatic / manual retry |
| Terminal external failure | No | Fix external system or disable step |
| Partial batch | Mixed | Retry failed items only |
| Invalid output | No | Fix service contract / parser |
| Artifact error | Depends | Restore artifact store / wrong-org check |
| Stale write after service | No auto | Re-read; new revision; retry write |
| Ambiguous identity / insufficient evidence | No | Human resolution / richer input |
| AI parse / validation failure | Policy | Repair policy or fail terminal |

Sanitize all errors — no secrets, no unrestricted payloads.

---

## 10. Testing

### Pyramid

1. Metadata / schema validation
2. Pure unit tests for handler logic
3. Contract tests (input/output schemas)
4. Registry binding tests
5. Pipeline invocation tests
6. Retry / idempotency tests
7. Artifact / DataRef tests
8. Production missing-binding fail-closed tests
9. Ops integration with `memorix-opx-pack` fixtures in a fresh `sandbox*` org
10. Credential / evidence scan (no secrets in ledgers)

### Recorded dependencies

Use recorded adapters for remote APIs and AI responses. They are explicit test/dev tools — never silent production defaults. Platform acceptance requires **no live AI**.

### Conformance (every service)

Definition validation · input/output validation · scope propagation · no-secret evidence · timeout · cancellation · retry classification · idempotency declaration · inline/DataRef limits · production registry resolution · no direct Mongo · no hidden writer/store access · structured errors.

Add specialized suites for connectors, external actions, enrichment, relationships, AI, artifacts, and batches.

---

## 11. Operate and troubleshoot

### Observability per invocation

`serviceId`, pipeline/run/step/attempt IDs, scope, duration, result status, retry classification, input/output artifact refs, external receipt, deployment/build identity, model evidence for AI.

HTTP surfaces: `/api/pipelines` (runs/attempts/artifacts), OpenAPI at `GET /api/openapi.json`. Studio Operate mirrors the same ledger.

### Operator playbook

1. Find the run for `sandbox*` + pipeline that invoked the service.
2. Open the failed step attempt; read structured error code.
3. Inspect input DataRef / captured revision (compare to current Explore data).
4. Inspect output artifact or receipt.
5. Fix metadata, binding, or handler; reinstall if definition changed.
6. Retry the step / resume the run — do not invent a second schedule.
7. Confirm Explore shows expected siblings/links after success.

### Update procedure

- Change logical contract only when behavior/schema changes.
- Update implementation/binding; run conformance.
- Update affected pipelines; validate agent packs; install deliberately.
- Running jobs use captured definitions/context per runtime contract — pack versions use `/api/metadata/versions` when Magit is enabled; do not invent parallel version stores in services.

### Retire procedure

1. Inventory pipeline / source references.
2. Replace consumers.
3. Disable new use.
4. Keep required historical run artifacts.
5. Remove metadata deliberately; remove binding; delete implementation.
6. Verify no production references.

---

## 12. Complete opx tutorials

Use a fresh org each time (`sandbox*` + `agentIds: ["opx"]`). Fixtures from `memorix-opx-pack` / localhost `opx-source`.

### 12.1 Procedure source connector

Pull paginated procedures → land exact raw → deduplicate by content hash → resume cursor → quarantine malformed items. Confirm **PB-2** raw exists before any snapshot promotion.

### 12.2 Work-item enrichment (runnable shape)

Scope: fresh `sandbox*` + `agentIds: ["opx"]`. Pack fixture: `opx-enrich-priority` in `@x12i/memorix-opx-pack`.

1. Install opx-pack (includes `metadata/services.json` + pipeline `opx-enrich-priority`).
2. Confirm effective metadata lists service id `opx-enrich-priority`.
3. Construct pipeline runtime with `metadataServices: { services: effective.services }` so `servicesFromMetadata` bridges `id` → `serviceId`.
4. Ensure a live **`enrich`** `PortHandler` returns a patch-plan draft (no Mongo).
5. Run v2 definition equivalent to:
 ```ts
 {
 pipelineId: "opx-enrich-priority",
 steps: [
 { stepId: "enrich", stepKind: "enrich", serviceId: "opx-enrich-priority" },
 { stepId: "write", stepKind: "write-record" },
 ],
 services: [{ serviceId: "opx-enrich-priority", kind: "worker" }],
 }
 ```
6. Read **WI-100** snapshot at exact revision before write; after success, exact-get shows scored fields; if Explore edited meanwhile, writer returns stale conflict — retry with fresh revision.

Unit bridge coverage: `memorix-pipeline` `service-registry.unit.test.ts`.

### 12.3 People relationship resolver

Employees and contractors (including **Alex**) as People abstract → resolver returns candidates → relationship engine writes four-field links → verify/rebuild. Service never writes links itself.

### 12.4 Work-item analysis

Capture snapshot / workflow / relationships for **WI-100** → analysis service returns draft with `analysisType` → pipeline persists sibling analysis content.

### 12.5 Decision service

Consume captured analysis → produce `decisionType` draft → persist decision sibling. Decision content does not itself perform an external action.

### 12.6 Narrative AI (recorded)

Capture exact context → invoke recorded AI adapter → validate structured output → store artifact or narrative content → replay with same captured input.

### 12.7 External action

Receive approved **WI-100** action → idempotency key → external receipt → safe retry returns same receipt.

### 12.8 Structural intelligence

Profile fixture data → produce People proposal artifact → review evidence → **explicitly** install metadata separately (never auto-install).

---

## 13. Antipatterns and troubleshooting

### Antipatterns

| Antipattern | Prefer |
|---|---|
| New service for a rename/shape | Mapping AST |
| Service writes Mongo / bypasses writer | Draft out → `write-record` |
| Service `PUT`s relationship links | Candidates → relationship engine |
| Secrets in metadata, records, or artifacts | `credentialRef` only |
| AI installs metadata or writes links | Proposal artifact + human install |
| Collect that also promotes snapshots | Memory raw → separate pipeline write |
| Action without idempotency key | Mandatory key + receipt reuse |
| Live AI required for opx acceptance | Recorded adapter / fixtures |
| Silent stub as production default | Fail closed; opt-in stubs only |
| Duplicate subjects to attach analysis | Sibling content on same `recordId` |

### Troubleshooting decision tree

```text
Missing binding / fail before run?
├─ Yes → register production binding; redeploy
└─ No

Invalid input / validation failure?
├─ Yes → fix caller, mapping, or schemaRef
└─ No

External / AI dependency flaky?
├─ Action → check idempotency key + receipt
├─ AI → use recorded adapter for acceptance; inspect response artifact
└─ Read/lookup → retry; inspect cursor / rate limits

Green service step, empty Explore?
├─ Missing write-record / relationship-write after draft?
└─ Wrong org / agent scope?

Links missing after resolve?
└─ Engine materialize / verify not run — service only proposed candidates
```

---

## 14. Reference

### Role comparison

| Role | Reads external? | Writes external? | Returns draft? | Uses AI? | Direct Memorix mutation? | Idempotency | Persistence owner |
|---|---|---|---|---|---|---|---|
| Collect | Yes | No | Raw handoff | No | Via Memory only | Cursor / content hash | Memory + data plane raw |
| Enrich | Optional | No | Yes | Optional | No — writer step | Key + revision write | Pipeline writer |
| Resolve | Optional | No | Candidates | Optional | No — relationship engine | Engine keys | Relationship engine |
| Action | Optional | Yes | Receipt | Optional | Domain write separate | **Mandatory** | External system + ledger |
| AI job | Via adapter | No | Yes | Yes | No — writer step | Captured input; one write | Pipeline writer |

### Packages

| Package | Use |
|---|---|
| `@x12i/memorix-metadata` | `services[]` definitions |
| `@x12i/memorix-pipeline` | Steps that invoke services |
| `@x12i/memorix-pipeline-runtime` | Run/attempt/artifact ledger |
| `@x12i/memorix-mapping` | Prefer before inventing a service |
| `@x12i/memorix-memory` | Collect / raw landing |
| `@x12i/memorix-data` | Canonical read/write ports |
| `@x12i/memorix-service` | HTTP `/api/*` |
| `@x12i/memorix-opx-pack` | Acceptance fixtures |
| `@x12i/core-service` | HTTP process compliance (ports, `/health`, `/_live`) |
| `@x12i/ports-manager` | Org port zones (Memorix **5100–5119**) |
| `@x12i/api-live-view` | Embeddable live request UI |

### HTTP process compliance (local services)

**Terminology:** TCP/HTTP **ports** (this section) are not Memorix **canonical data ports** (`PortHandler` / `write-record`). Different layers, same English word.

| Audience | Action |
|---|---|
| Remote Memorix **client** (calls `/api/*`) | Do **not** install these kits |
| New HTTP **worker** Memorix (or Studio) will call | **Must** use `@x12i/core-service` |
| Studio / opx-source / memorix-service | Already compliant |

Any x12i/exellix process that **binds an HTTP port** should use `@x12i/core-service` (pulls in `@x12i/ports-manager` + `@x12i/api-live-view`).

#### Compliance contract

1. Port from the org zone map (`port-map.json`) — env override OK; avoid/quarantine enforced 
2. `GET /health` → `{ ok, service, … }` 
3. `/_live` (+ inbound/worker rings) via api-live-view 
4. `x-correlation-id` on request/response 
5. Startup banner: origin · health · live · docs 

#### Fastify

```ts
import Fastify from "fastify";
import { attachCoreFastify } from "@x12i/core-service/fastify";

const app = Fastify();
const core = await attachCoreFastify(app, {
 identity: {
 id: "@x12i/my-enrich-worker",
 title: "Ops enrich worker",
 zoneId: "memorix",
 portKey: "api", // even API default in zone
 portEnv: "MY_WORKER_PORT",
 docsPath: "/openapi.json",
 },
 getHealth: async () => ({ ok: true, service: "@x12i/my-enrich-worker" }),
});

await app.listen({ port: core.port, host: "127.0.0.1" });
```

#### Node `http`

```ts
import http from "node:http";
import { createCoreNodeHttp, listenAndAnnounce } from "@x12i/core-service";

const core = createCoreNodeHttp({
 identity: {
 id: "opx-source",
 title: "Ops Source",
 zoneId: "memorix",
 portKey: "opxSource",
 portEnv: "OPX_SOURCE_PORT",
 docsPath: "/openapi.json",
 },
});
// tryHandleCore → /health + /_live; then your routes
```

#### Ports manager (Memorix zone)

| Default | Port | Env |
|---|---|---|
| `service` / `api` | **5100** | `MEMORIX_SERVICE_PORT` |
| `studio` / `ui` | **5101** | `MEMORIX_STUDIO_PORT` / `VITE_DEV_PORT` |
| `opxSource` | **5102** | `OPX_SOURCE_PORT` |
| `statusHub` | **5103** | `STACK_STATUS_PORT` |

Rules: zone **5100–5119** (20 contiguous); **even = API**, **odd = UI**; never bind avoid list (AirPlay **5000/7000**, …); quarantine **5000–5099**. CLI: `npx x12i-ports zone memorix`. Deep reference: package READMEs for `ports-manager`, `core-service`, `api-live-view`.

Prefer `core-service` over wiring `api-live-view` alone. Register the worker’s `ServiceRef.endpoint` to the even API origin the registry will POST to.

### Authoring checklist

- [ ] Decision guide says “service,” not mapping/Memory/relationship/pipeline alone
- [ ] Metadata has logical I/O + capabilities; no secrets/URLs as identity
- [ ] `ServiceRef` registered (`serviceId`); prod fails closed without it
- [ ] Handler is a `PortHandler` on a real `StepKind` (not invented `invoke-service`)
- [ ] Side effects and idempotency declared
- [ ] Drafts vs persistence split clear
- [ ] HTTP workers use `@x12i/core-service` (`/health`, `/_live`, zone port)
- [ ] Conformance + opx fixture tests green on `sandbox*`
- [ ] Evidence scan: no secrets in ledgers/artifacts

### Glossary (service terms)

| Term | Meaning |
|---|---|
| Service | Named capability with one logical pack definition (`id`) |
| ServiceRef | Runtime binding (`serviceId` + `kind` + optional endpoint) |
| Role / capability | Classification on that one model |
| StepKind / PortHandler | Executable pipeline step surface — dispatch key |
| Binding | Registry resolve for a `serviceId` (not handler dispatch) |
| Draft | Proposed content — not yet stored |
| DataRef | Reference to inline or artifact payload |
| Credential ref | Pointer to a secret; never the secret |
| Attempt | One try of a pipeline step that may invoke a service |
| TCP port / zone | Local bind address from ports-manager — not a data port |

### Next

- [Building Pipelines — Developers](../../08-pipelines/developers/BOOK.md)
- [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md)
- [Intelligence](../../10-intelligence/developers/BOOK.md)
- Studio-oriented twin → [Builders](../builders/BOOK.md)

---

## 15. Simulation mode for services

Callable HTTP services and pack sources that participate in Studio simulation MUST use **`@x12i/api-simulator`** — same engine as connector certification, with **pack-owned domain scenarios**.

| Requirement | Detail |
|-------------|--------|
| Advertise | `/health.simulation = { supported, active, scenarioId? }` (APS-CF-FR-011) |
| Assets | Ship `simulation/pack.simulation.json` + data in the package (APS-CF-FR-012) |
| Studio | Operator toggles Simulation; `memorix-service` sends/receives `x-memorix-simulation` |
| Mock upgrade | Prefer **simulation** wording; do not expand unit `mock-provider` into product mode |
| Gaps | Missing APS APIs → write APS-CF-FR/CR; **no** private mock HTTP workaround |

opx and knowx ship tailored assets under `memorix-opx-pack/simulation/` and `memorix-knowx-pack/simulation/`. Host rebuild as APS package-sim is **blocked** on APS-CF-CR-005 — see `docs/connector-framework/APS-PACKAGE-SIM-BLOCKED.md`.

Tutorial: `add-aps-simulation-to-service`.