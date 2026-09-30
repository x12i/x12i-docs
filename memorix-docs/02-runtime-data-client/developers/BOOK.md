# Memorix Runtime Data Client Guide

**Audience:** Application, connector, agent-runtime, SDK, and script authors that call Memorix through the supported service boundary. 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Packages:** `@x12i/memorix-service` (sole HTTP composition root) · `@x12i/memorix-data` (in-process data plane only) · Studio (sole product UI). 
**Prerequisites:** [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) · [Platform Overview](../../00-platform-overview/developers/BOOK.md). 
**Status:** Present-tense product documentation for the frozen client runtime boundary. Developers only — there is no builders twin for this book.

---

## How to read this guide

1. Start with the **central mental model** below — every later chapter assumes it.
2. Work chapters in order when you are learning; jump by task when you already know the envelope.
3. Labels used throughout:
 - **Stored** — persisted subject content or four-field relationship links
 - **Virtual / calculated** — composition, abstract projection, relationship expansion at read time
 - **Operational** — pipeline runs, Memory pulls, quarantine, artifacts, verify/rebuild reports
4. OpenAPI is authoritative for path names and schemas: `GET /api/openapi.json` on a running `memorix-service`.
5. This book teaches **how clients discover, read, write, compose, query, and handle failures**. It does not re-teach format law — that lives in Format for Dummies.

**Companion distinction:** Format for Dummies answers “what does this record mean?” This guide answers “how do I safely get and change it through the service?”

---

## The central mental model

A client never “talks to Mongo.” A client talks to **Memorix Service**, which applies scope, metadata, revision preconditions, and routing through `@x12i/memorix-data`.

Clients work with **subjects** and **content instances**:

| Idea | What the client uses |
|---|---|
| Subject | Stable `recordId` (e.g. Alex, `wi-100`, `proc-2`) — never Mongo `_id` |
| Storage key | Internal Mongo `_id` of one content instance (equals `recordId` for singletons) |
| Concrete type | `objectType` (`employees`, `work-items`, `playbooks`) |
| Kind of content | `contentType` (`snapshots`, `workflow`, `raw`, `analysis`, …) |
| Which instance | Optional discriminator (`analysis:capacity`, `decisions:priority`) |
| Version of that instance | Integer `revision` (≥ 1) |
| Same subject, other content | Composition (siblings share `recordId`) |
| Different subjects | Relationships (four-field links, never copied payloads) |
| Named union (People) | Abstract projection — virtual; no abstract collection |
| Run history / artifacts | Operational stores — not subject siblings |

```text
Client (app / agent / script / SDK)
 │ x-memorix-org-id + x-memorix-agent-ids
 ▼
memorix-service (sole HTTP API)
 │
 ▼
@x12i/memorix-data (trusted in-process only)
 │
 ▼
routed stores (domain content, relationships, Memory, ops ledgers)
```

**Studio** is the sole product UI over the same scope and APIs. Remote hosts should prefer HTTP; do not install internal packages just to bypass the service.

Authoritative runtime boundary: `memorix-service` OpenAPI · `orgId` + `agentIds[]` · data-plane behavior behind the service · metadata / relationship / Memory / pipeline contracts **as exposed to clients**.

---

## 1. Client mental model in practice

### Subjects and content instances

- **Alex** is one employee subject: one `recordId`, many possible siblings (`snapshots`, `workflow`, `knowx`, …).
- **WI-100** is one work-item subject: snapshot, workflow, analyses, and decisions are separate content instances.
- **PB-2** is one playbook subject; revising its knowledge snapshot bumps *that* instance’s revision, not “the playbook’s global revision.”

Revision belongs to **one content instance**, not to the subject as a whole. Two analyses on `wi-100` each have their own revision counter.

### What clients never do

| Never | Why |
|---|---|
| Create “abstract records” or abstract collections | Abstracts are virtual projections |
| Persist relationship expansions as source-of-truth | Expansion is a current view at read time |
| Address by Mongo `_id` or invent collection names | Business identity is `recordId` + type address |
| Infer row-level auth from `agentIds` | Agents select **metadata**, not which org rows you may see |
| Write domain content with a Mongo driver | Mutations go through the data plane only |

### Decision tree — what am I addressing?

```text
Do I need one content instance?
├─ Yes, singleton (snapshots, workflow, …)
│ → (objectType, contentType, recordId)
└─ Yes, multi-instance (analysis, decisions, …)
 → (objectType, contentType, recordId, discriminator)

Do I need several siblings of one subject?
└─ Explicit compose — response keeps arrays per contentType

Do I need a union across concrete types (People)?
└─ Abstract get/list — retain concrete objectType on each hit

Do I need neighbors of a different recordId?
└─ Relationship query / expand — four-field links + current targets
```

### May / must-not

- **You may** call service HTTP from any trusted host with scope headers.
- **You may** use `@x12i/memorix-data` **inside** the platform process that already hosts the service.
- **You must not** treat package internals, adapters, or Mongo keys as the public client contract.
- **You must not** use live/legacy orgs (`fieldstone`, `neo`, …) for acceptance — use fresh `sandbox*` with `agentIds: ["opx"]`.

---

## 2. Connection and scope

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

## 3. Metadata discovery for runtime clients

Before constructing reads and writes, discover **effective** metadata for your scope.

Clients typically need:

- Effective object types and content types
- Data categories and routing implications
- Discriminator metadata (path, required/default)
- Property / schema / view descriptors for UI and validation
- Lifecycle rules where exposed
- Abstract types and bindings
- Relationship definitions
- Mapping / write capabilities relevant to your job

### Raw vs effective

| Kind | Meaning for clients |
|---|---|
| Raw pack metadata | What was installed/published |
| **Effective** metadata | What this `orgId` + `agentIds[]` resolves to *now* |

Prefer effective endpoints for runtime addressing. Inheritance provenance and multi-agent conflict resolution are server concerns; clients should treat conflicts as metadata errors to surface, not silently pick a winner.

### Caching guidance

- **You may** cache effective metadata for the duration of one user operation or short request batch.
- **You must** invalidate when the org’s metadata fingerprint/checksum changes, or after install/publish.
- **You must not** hardcode Mongo collection names derived from types.
- On metadata validation errors, fail closed — do not guess addresses.

### Practical flow

1. `GET /api/openapi.json` — learn operation IDs and schemas.
2. `GET /api/metadata/...` — resolve kinds, object/content types, abstracts, views (exact paths in OpenAPI).
3. Confirm discriminator defaults before writing multi-instance content.
4. Drive list columns and forms from view/property descriptors — do not invent host-side schemas.

### OpX example

For `sandboxabc123` + `opx`, discover that `work-items` exposes `snapshots`, `workflow`, `analysis`, `decisions`; that `People` is an abstract over `employees` ∪ `contractors`; that relationship definition `employee-owns-work-item` exists. Only then address `wi-100` or Alex.

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/metadata/kinds" | head
```

---

## 4. Exact content reads

Exact reads retrieve **one** content instance. They do **not** automatically compose siblings or expand relationships.

### Addressing

| Field | When |
|---|---|
| `recordId` / `id` | Always for get-by-id |
| `objectType` | Required for concrete content |
| `contentType` | Required for concrete content |
| Discriminator | When the content profile is multi-instance |
| Projection / view | When the API exposes a view name |
| Scope | Always |

### What you can retrieve

- Singleton content (e.g. Alex’s employee snapshot)
- Discriminated content (e.g. `wi-100` analysis `capacity`)
- Missing content → not-found / unavailable semantics (see errors)
- Reserved-but-empty subject → identity reserved, content not yet present
- Raw, snapshot, workflow, context, analysis, decision, discovery — as metadata allows

### Typical response envelope fields

`format`, `recordId`, `revision`, `objectType`, `contentType`, `dataCategory`, optional discriminator, `concept`, `data`, `_system`, plus request/correlation id on the HTTP layer.

### Example — read WI-100 snapshot

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/content?objectType=work-items&contentType=snapshots&id=wi-100"
```

```ts
async function getSnapshot(recordId: string) {
 const url = new URL("/api/data/content", client.baseUrl);
 url.searchParams.set("objectType", "work-items");
 url.searchParams.set("contentType", "snapshots");
 url.searchParams.set("id", recordId);
 const res = await fetch(url, { headers: scopeHeaders(client) });
 if (!res.ok) throw new Error(await res.text());
 return res.json(); // memorix-record/2
}
```

### May / must-not

- **You may** read one instance and later compose if the UI needs siblings.
- **You must not** assume a get returns related employees “because the work item mentions them.”
- **You must not** treat absence of a sibling as an error unless your product requires that sibling.

---

## 5. Listing and querying

Lists return pages of content (or operational items). Prefer the accepted query grammar — never raw Mongo operators.

### Safe query surface (conceptual)

| Concern | Client rule |
|---|---|
| Field paths | Only allowlisted paths (e.g. `data.status`, system timestamps as documented) |
| Operators | Service-defined; injection-shaped Mongo ops rejected |
| Sort | Documented fields + direction; server supplies stable tie-breaker |
| Limit | Required/capped (content lists commonly max 200) |
| Cursor | Opaque; bound to original query/sort/shape |
| Empty page | Valid terminal or sparse page — honor `pageInfo` |
| Cursor mismatch / expiry | Restart pagination from the beginning |

### Explain

- Cursors are **opaque** — do not decode, edit, or reuse across different queries.
- Changing filter/sort/shape requires a **new** first page.
- Unbounded scans are rejected where the service enforces bounds.
- Raw Mongo operators are rejected; Mongo injection is never supported.

### Examples (ops)

**List work-item snapshots**

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/content?objectType=work-items&contentType=snapshots&limit=50"
```

**Filter / sort / page** (shape follows OpenAPI — illustrative):

- Filter `data.status=in-progress` for open work.
- Sort by `_system.modifiedAt` descending with server tie-breaker.
- Pass `cursor` from `pageInfo.nextCursor` until absent.
- List only `analysis` with a specific discriminator when the API exposes it.
- On cursor mismatch → start over; do not “fix” the cursor string.

```text
GET ...&limit=50&cursor=<opaque>
→ { records|items, pageInfo: { nextCursor } }
```

Deeper pagination law lives in [Lists, queries, pagination](../../03-lists-queries-pagination/developers/BOOK.md).

### Antipatterns

- Client-side `find({ $where: … })` mental models against Memorix.
- Parallel “page 1” fetches with different sorts glued into one UI table.
- Assuming insertion order without a documented sort.

---

## 6. Explicit composition

Composition is **requested**. Same `recordId`, multiple content types/instances.

### Shape rules

- Response uses **arrays per content type** (even singleton types appear as arrays in compose).
- Siblings are **not** flattened into one mega-document.
- Clients may select which content types to include.
- Workflow / context / analysis / decisions appear only when selected.
- Composition carries **no** relationship definitions — neighbors stay relationship APIs.

### OpX examples

| Request | Result idea |
|---|---|
| Compose `wi-100` with `snapshots` + `workflow` | One snapshot array entry + workflow array entry |
| Include two analyses | `analysis: [capacity, delivery-risk]` (names illustrative) |
| Include three decisions | Arrays under decisions; independent revisions |
| Optional sibling missing | Empty array or omitted per contract — not a fake null record |

```text
composeSubject(wi-100)
 snapshots[] revision N
 workflow[] revision M
 analysis[] each own revision
 decisions[] each own revision
```

```bash
curl -sS -X POST \
 -H "content-type: application/json" \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 -d '{"recordId":"wi-100","explicit":true,"contentTypes":["snapshots","workflow","analysis","decisions"]}' \
 "$BASE/api/data/compose"
```

OpenAPI operation: `dataCompose`. `explicit: true` is required. Response keeps **arrays per content type**; missing siblings are empty/omitted arrays (plus warnings when the contract exposes them) — not invented singleton objects.

### May / must-not

- **You may** compose for a dossier / Studio Explore-style view.
- **You must not** invent a single “subject revision” by taking `max(sibling revisions)`.
- **You must not** flatten arrays into one object keyed only by content type when multiple discriminators exist.
- **You must not** call compose as `GET` with query params — the service accepts **`POST /api/data/compose`** only.

---

## 7. Abstract reads

Abstracts are **virtual projections** over concrete records. There is no `People` collection and no abstract `recordId`.

### Operations

- **Get** one abstract projection by concrete identity under an abstract type.
- **List** an abstract union (e.g. People = employees ∪ contractors).
- Each hit retains concrete `recordId` + `objectType`.
- Direct **pushdown** filters run when the service can map them; unsupported non-pushdown queries fail clearly.
- Cross-collection pagination is deterministic when exposed — trust the cursor, do not reimplement merges.
- Abstract binding/provenance appears where the API exposes it.

### OpX example — list People

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/abstract?abstractType=People&limit=50"
```

Alex may appear as `objectType: "employees"`. A contractor peer appears as `objectType: "contractors"`. Both are People in the UI; neither is stored under a People collection.

### May / must-not

- **You may** bind UI forms to abstract property names when bindings exist.
- **You must not** construct abstract storage paths or invent abstract record ids.
- **You must not** write “into People” except via supported abstract reverse-write (`patchAbstract`) that targets one concrete member.

---

## 8. Relationship reads

Default content reads contain **no** relationships. Expansion is opt-in.

### Capabilities

- Explicit relationship include / `expandRelationships`
- Forward and inverse traversal as exposed
- Filter by relationship definition
- Independent relationship pagination
- Selected target content types
- Abstract target projection where supported
- Depth-one default / hard limits
- Unresolved targets surfaced (do not invent data)
- Related-property filter/sort only when bounded
- Diagnostics when a query would be unbounded

### Virtual wrapper

```json
{
 "source": {
 "format": "memorix-record/2",
 "recordId": "employee-10",
 "objectType": "employees",
 "contentType": "snapshots"
 },
 "relationships": {
 "items": [
 {
 "definition": "employee-owns-work-item",
 "fromRecordId": "employee-10",
 "toRecordId": "wi-100",
 "targetStatus": "resolved"
 }
 ],
 "pageInfo": {}
 }
}
```

Clarify:

- Target content is **current at read time**.
- Target content is **never copied onto the source** as authoritative storage.
- Updating Alex’s snapshot changes future expansions; the **stored link remains four fields**.
- Clients **must not** persist the expansion wrapper as the system of record.

### Four-field links only

Authoritative storage is the central relationships collection: definition + endpoints (+ allowed link metadata). No root `associated*`, no copied neighbor payloads, no relationship sibling content as product storage.

### Unresolved targets

If `wi-100` was removed or never landed, expansion may return `targetStatus: "unresolved"`. Treat that as readable state — decide whether to retry later or show a gap in the UI.

### Ops story

Alex owns WI-100. Get Alex’s snapshot with relationship include for `employee-owns-work-item`. You see a four-field link and optionally the current WI-100 target. Patch Alex’s title → link unchanged → next expansion shows the new title on the source and current WI-100 on the target.

---

## 9. Concrete writes

Supported write operations through the data plane:

| Op | Intent |
|---|---|
| `add` | Create only if absent |
| `upsert` | Create if absent **or** update at exact revision |
| `patch` | Partial update at exact revision |
| `replace` | Full content replace at exact revision |
| `remove` | Delete instance at exact revision |

Every write requires:

- Memorix scope
- Concrete content address (`objectType`, `contentType`, `recordId`, discriminator if needed)
- Explicit precondition
- Immutable envelope fields respected

### Preconditions

```json
{ "kind": "absent" }
```

```json
{ "kind": "revision", "revision": 3 }
```

| Op | Precondition |
|---|---|
| `add` | `absent` |
| `patch` / `replace` / `remove` | Exact `revision` |
| `upsert` | `absent` **or** exact `revision` |

Explain:

- Blind overwrite is **forbidden**.
- Successful create produces **revision 1**.
- Successful update increments revision **once**.
- Stale write performs **no mutation** (conflict).
- Failure atomicity: a rejected write leaves the prior revision unchanged.

### Immutable / ownership reminders

- Do not patch `format`, subject identity, or discriminator in place.
- Lifecycle and server timestamps follow ownership rules (chapter 13).
- Directory identity conflicts stop the write — `recordId` already bound to a different object type/category.

### Example — add then patch WI-100

```ts
// Create snapshot (absent)
await writeContent({
 op: "add",
 objectType: "work-items",
 contentType: "snapshots",
 recordId: "wi-100",
 precondition: { kind: "absent" },
 record: {
 format: "memorix-record/2",
 recordId: "wi-100",
 objectType: "work-items",
 contentType: "snapshots",
 dataCategory: "entity",
 concept: { title: "Prepare quarterly operations review" },
 data: { status: "in-progress", priority: "normal" },
 },
});

// Later: patch with exact revision from prior read
await writeContent({
 op: "patch",
 objectType: "work-items",
 contentType: "snapshots",
 recordId: "wi-100",
 precondition: { kind: "revision", revision: 1 },
 patch: [{ op: "set", path: "data.status", value: "blocked" }],
});
```

Wire the same intent through `/api/data` per OpenAPI — never via Mongo `updateOne`.

### Retry behavior (preview)

Network unknown after write → re-read before sending another write. Stale revision → reconcile; do not convert to blind upsert. See chapters 19–20.

---

## 10. Patch language

Patches are structured operations with path rules — not free-form JSON Merge Patch against the whole envelope unless the contract says so.

### Typical operations

| Op | Use |
|---|---|
| `set` | Set a value at an allowed path |
| `unset` / remove | Clear an allowed path where supported |

### Path rules (client view)

- Prefer paths under `data`, and allowed `concept` / `_system` subsets per contract.
- Envelope fields (`format`, `recordId`, `objectType`, `contentType`, …) are immutable via patch.
- Discriminator values are immutable via patch/replace.
- Lifecycle modifications follow metadata rules — illegal transitions fail.
- Concept / data / system ownership is contract-defined; do not invent cross-bucket ownership.
- Conflicting ops in one request fail validation.
- Invalid or unsafe paths fail before mutation.
- Validation runs **after** patch application against V2 + profiles.

### Valid vs invalid (illustrative)

**Valid**

- Set `data.priority` on WI-100 snapshot.
- Unset an optional `data` field allowed by schema.
- Set `concept.title` when the profile allows title edits.

**Invalid**

- Set `revision` or `format`.
- Set discriminator in place.
- Set root `associatedEmployees` or any `associated*`.
- Patch Mongo `_id`.
- Invent `/../../` or injection-shaped paths.
- Conflicting `set` + `unset` on the same path in one request.

### After patch

Re-read if your client needs the server-normalized record (defaults, timestamps, omitted empty buckets). Do not assume the patch document equals the stored document byte-for-byte.

---

## 11. Discriminated content writes

Multi-instance content is addressed by:

```ts
{
 recordId: string;
 contentType: string;
 discriminatorPath: string; // from content profile metadata
 discriminatorValue: string; // e.g. "capacity"
}
```

### Rules

1. Discriminator metadata comes from the **content profile**.
2. Default (if any) is applied **before** addressing and is **persisted**.
3. Missing required discriminator fails **before** reservation.
4. Explicit default and omitted-with-default identify the **same** instance.
5. Discriminator **cannot** be changed with patch/replace — remove then add.
6. Each discriminator instance has an **independent** revision.
7. Internal storage key is **not** a client identifier.

### OpX examples

| Case | Behavior |
|---|---|
| Two analyses on `wi-100` (`capacity`, `delivery-risk`) | Two instances, two revisions |
| Different decision types | Separate instances under `decisions` |
| Duplicate discriminator add | Conflict / duplicate — read existing |
| Missing required discriminator | Fail before write |
| Patch that changes discriminator | Immutable failure |

```bash
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/data/content?objectType=work-items&contentType=analysis&id=wi-100&discriminator=capacity"
```

```ts
await writeContent({
 op: "add",
 objectType: "work-items",
 contentType: "analysis",
 recordId: "wi-100",
 discriminatorValue: "capacity",
 precondition: { kind: "absent" },
 record: {
 format: "memorix-record/2",
 recordId: "wi-100",
 objectType: "work-items",
 contentType: "analysis",
 dataCategory: "entity",
 data: { kind: "capacity", score: 0.72 },
 },
});
```

---

## 12. Abstract writes

Supported flow: **`patchAbstract`** (name per OpenAPI / data plane).

1. Abstract type (e.g. `People`)
2. Concrete `recordId` (Alex)
3. Expected **concrete** revision
4. Abstract-shaped changes
5. Binding resolution → generated concrete update plan
6. **One** concrete mutation

### Failures (fail closed)

| Failure | Meaning |
|---|---|
| Concrete record not a union member | Alex’s type not in People |
| Unknown abstract property | No binding |
| Non-reversible binding | Cannot map write safely |
| Multi-target binding | Would touch more than one concrete path |
| Conflicting reverse paths | Ambiguous plan |
| Stale concrete revision | Refetch and retry |
| Invalid generated path | Plan rejected |

Abstract writes **never** create abstract records. They only reverse-map onto concrete content.

### OpX example — patch People.title

```ts
await patchAbstract({
 abstractType: "People",
 recordId: "employee-10", // Alex
 expectedRevision: 4,
 changes: [{ op: "set", path: "title", value: "Operations lead" }],
});
// → one concrete employees snapshot patch
```

---

## 13. Lifecycle and timestamps

### Client responsibilities

| Concern | Guidance |
|---|---|
| `state` / lifecycle entries | Follow metadata lifecycle rules; do not invent illegal transitions |
| `createdAt` / `modifiedAt` | Prefer server ownership; do not fake them to “win” sorts |
| `observedAt` | May come from the external source when modeling observation time |
| Provenance | Supply when the content type requires it (e.g. KnowX); never put secrets in provenance |
| Revision vs lifecycle | Different knobs — revision is concurrency; lifecycle is process history |

Operational **run history** does not belong on subject records. Pipeline/Memory ledgers own execution evidence.

### May / must-not

- **You may** send source-observed timestamps when the contract allows.
- **You must not** stamp `modifiedAt` client-side to bypass optimistic concurrency.
- **You must not** embed pipeline attempt logs inside `wi-100` snapshot `.data` as a substitute for ops ledgers.

### OpX example

PB-2 knowledge snapshot transitions through an allowed lifecycle entry when a playbook revision is published. The content instance revision increments once for the successful write; lifecycle records the process event separately.

---

## 14. Raw data clients and Memory

Preferred source-ingestion path:

1. Connector client uses **Memory** APIs.
2. Every accepted source item lands as **raw** content.
3. Original payload remains under `.data`.
4. Source identity / routing comes from metadata.
5. Context vs knowledge differ by retention.
6. Identical knowledge payloads may deduplicate.
7. Context can expire / discard per policy.
8. Malformed items go to **quarantine**.
9. Cursor / checkpoint behavior is Memory-owned.
10. Connector is **read-only** toward the external source.

### Secrets

Memory APIs accept **`credentialRef` only** — never raw secrets in request bodies or landed payloads.

### Direct raw writes

If exposed at all, they must obey the same writer/precondition rules and must **not** bypass Memory source provenance for connector-shaped ingestion.

### OpX example

Pull employees from localhost `opx-source` into org `sandboxabc123`. Alex’s provider JSON lands under raw `.data`. A later pipeline promotes a snapshot. Do not `insertOne` into a guessed `employees_raw` collection.

```bash
# Memory pull / quarantine paths — see OpenAPI /api/memory
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/memory/..."
```

---

## 15. Relationship mutation boundary

Ordinary clients **cannot** manually create arbitrary relationship links.

| Allowed | Forbidden |
|---|---|
| Trigger authorized discover / verify / rebuild when exposed | Product `PUT`/`DELETE` of individual links (`405` on ad-hoc mutation) |
| Rebuild **one** relationship definition | Assume metadata publish auto-rebuilds all links |
| Read / expand four-field links | Copied associated payloads |
| | Relationship sibling writes as authoritative storage |
| | Root `associated*` writes |

Materialization belongs to `@x12i/memorix-relationships` / pipelines — not to host apps inventing edges.

### Ops story

After Alex and WI-100 snapshots exist, a discover/materialize step creates a four-field `employee-owns-work-item` link. Updating Alex’s title does **not** rewrite the link. Rebuilding that definition refreshes links for that definition only. Metadata install alone does not magically rebuild.

```bash
# Verify / rebuild — not ad-hoc link CRUD
curl -sS \
 -H "x-memorix-org-id: $ORG" \
 -H "x-memorix-agent-ids: $AGENTS" \
 "$BASE/api/relationships/..."
```

---

## 16. Workflow clients

Workflow is **ordinary sibling content** on the subject.

- Read/write through the data API (and `/api/workflow` as a specialized view of the same rules).
- Exact revision required for updates.
- Explicit composition when the UI also needs snapshot/analysis.
- No separate “workflow database” semantics.
- Studio workflow surfaces are views over canonical content operations.

### OpX example — edit WI-100 workflow

1. GET workflow sibling for `wi-100` → note `revision`.
2. PATCH assignee / step with that revision.
3. On conflict, re-read, merge, retry.
4. Compose with snapshot when the page shows both status and assignment.

```ts
async function editWorkflow(recordId: string, nextAssignee: string) {
 const current = await getContent({
 objectType: "work-items",
 contentType: "workflow",
 recordId,
 });
 await writeContent({
 op: "patch",
 objectType: "work-items",
 contentType: "workflow",
 recordId,
 precondition: { kind: "revision", revision: current.revision },
 patch: [{ op: "set", path: "data.assignee", value: nextAssignee }],
 });
}
```

See also [Workflow & Studio](../../09-workflow-and-studio/developers/BOOK.md).

---

## 17. Operational clients

Operational artifacts are **not** subject records.

Clients may:

- Start pipeline runs; inspect runs and step attempts
- Retry failed steps; resume runs
- Retrieve DataRef / artifacts
- Inspect captured run context
- Inspect Memory pulls and quarantine
- Inspect relationship verify/rebuild reports
- Inspect intelligence **proposals** (never auto-install)

Route families: `/api/pipelines` · `/api/memory` · `/api/relationships` · `/api/intelligence` · `/api/operations` · `/api/data-journey`.

### Data journey (evidence / Explore)

Read-only family for evidence cones and expected-vs-filled coverage (views as **slots only** — descriptors never invent available cells):

| Method | Path | Use |
|---|---|---|
| `GET` | `/api/data-journey/object-types` | Selector from effective metadata |
| `GET` | `/api/data-journey/journeys` | Real runs (+ fixture option when exposed) |
| `POST` | `/api/data-journey/matrix/query` | Sparse DB/SVC matrix from evidence |
| `POST` | `/api/data-journey/coverage` | Expected (views) − filled (evidence) |
| `GET` | `/api/data-journey/expected-slots` | Descriptor slots only |
| `GET` | `/api/data-journey/evidence/:ref` | Cell drill-down (values opt-in) |

Full Memory → pipeline → client-read narrative: [docs/runtime-data-journey.md](../../../docs/runtime-data-journey.md) (Act V). Package notes: `@x12i/memorix-data-journey` — remote apps call HTTP only.

### Partial failure

Do not blindly re-run an entire pipeline when one step failed — use the retry/resume operations for the failed step/run.

### Intelligence

Proposals are suggestions. Humans (or explicit install APIs) install metadata. Agents must not treat a proposal as already-published truth.

### OpX example

1. Memory pull lands Alex raw from opx-source.
2. Pipeline run promotes snapshot; one step fails validation.
3. Retry **that** step; retrieve artifact for the failed attempt.
4. Read the promoted (or still-raw) content via `/api/data` — do not confuse the artifact with the subject record.
5. Optionally query `/api/data-journey/coverage` for the same org/agents to see expected slots vs filled evidence.

---

## 18. Error catalog (client-facing)

For each error, clients should know: code, HTTP status, whether retryable, whether to refetch, whether the same body may be repeated.

| Situation | Typical status / code class | Client action |
|---|---|---|
| Invalid scope / singular `agentId` | `400` | Fix headers; do not retry unchanged |
| Unknown object/content type | `400` / validation | Rediscover metadata |
| Missing content | `404` / `READ_NOT_FOUND` | Create with `absent` or show empty UI |
| Directory identity conflict | conflict / validation | Stop — `recordId` already bound differently |
| Missing discriminator | validation | Supply required discriminator |
| Immutable discriminator | validation | Remove then add; do not patch |
| Duplicate add | conflict | Read existing content |
| Stale revision | `409` | Refetch, reconcile, retry with new revision |
| Absent-precondition conflict | conflict | Content already exists — switch to revision write |
| Immutable envelope | validation | Remove illegal paths from patch |
| Invalid lifecycle | validation | Follow allowed transitions |
| Validation failure | `400` | Fix body against schema/profile |
| Unsafe query / injection-shaped filter | `400` | Rewrite with allowlisted grammar |
| Cursor mismatch | `400` | Restart list from page 1 |
| Unsupported abstract pushdown | `400` | Narrow query or query concrete types |
| Abstract non-reversible / non-member | `400` | Fix abstract write inputs |
| Relationship query unbounded | `400` | Add bounds / change traversal |
| Unresolved target | readable state | Show gap; optional later retry |
| Missing canonical runtime port | platform | Misconfig — not a client retry loop |
| Artifact not found / wrong org | `404` | Fix org or artifact id |
| Pipeline partial failure | run status | Retry failed step/run op |
| Malformed Memory item | quarantine | Inspect quarantine; fix source mapping |
| Durable route `503` in `dev` without Mongo | `503` | Use `prod` + `MONGO_URI` or accept in-memory limits |

Studio and HTTP both surface these classes; decode the structured error body when present.

### Example — stale write

```text
PATCH wi-100 snapshots expectedRevision=3
→ 409 WRITE_STALE_REVISION (current is 4)
→ GET again → merge → PATCH expectedRevision=4
```

---

## 19. Retry and concurrency guidance

| Failure | Retry unchanged? | Required client action |
|---|---|---|
| Network failure before response | Maybe | Read current state / idempotency result before rewriting |
| Stale revision | **No** | Refetch, reconcile, retry with new revision |
| Duplicate add | **No** | Read existing content |
| Temporary service failure | Yes where operation is idempotent | Preserve request id / precondition |
| Cursor mismatch | **No** | Restart query |
| Partial pipeline failure | No full blind rerun | Retry failed step/run operation |
| Unresolved relationship target | Readable state | Decide whether to retry later |

**Do not** “fix” stale conflicts by converting exact-revision writes into blind upserts.

### Safe concurrent edit recipe (Alex title)

1. GET employee snapshot → `revision = N`.
2. PATCH with `expectedRevision: N`.
3. On `409` stale: GET again → merge fields → PATCH with new revision.
4. Never loop the original patch body forever.

### Bounded backoff

For transient `503` / network blips on **idempotent** reads or carefully preconditioned writes: exponential backoff with a hard cap. For non-idempotent uncertainty: always re-read first.

---

## 20. Idempotency

| Mechanism | Role |
|---|---|
| Deterministic record/content addressing | Same address → same instance |
| `absent` / revision preconditions | Make create/update safe under retry *when* preconditions still hold |
| Relationship deterministic IDs | Rebuilds converge |
| Memory content hashes | Knowledge dedupe / integrity |
| Pipeline at-least-once | Steps must be safe or checkpointed |
| Request correlation / idempotency keys | Use when the API exposes them |

### Which ops are safe to repeat?

- **Safe-ish:** reads; verify; get artifact by id; Memory pull with durable cursors (per contract).
- **Require reconciliation:** any write after unknown network outcome; stale conflicts; duplicate adds.

Prefer idempotency keys for side-effecting pipeline steps derived from `(scope, subject, step, inputRevision)` when the service exposes them.

---

## 21. Compatibility and versioning

| Knob | Client expectation |
|---|---|
| Record format | `memorix-record/2` |
| HTTP API | Versioned via OpenAPI on the running service |
| SDKs | Generate from **accepted** OpenAPI; hand conveniences must still pass contract tests |
| Request content types | As declared in OpenAPI |
| Deprecated routes | Documented; do not build new clients on them |
| Lightweight `associated*` | Migration/compat only — production writers reject new root associated writes |
| Present / V1 | Migration input, not target truth |
| Unknown fields | Envelope rejects unknown roots; follow schema policy inside `.data` |
| Feature discovery | Prefer OpenAPI + metadata capabilities over guessing |

Breaking changes appear as OpenAPI / gate changes — detect contradictions against accepted implementation rather than documenting guesses.

---

## 22. Client anti-patterns

Explicitly avoid:

1. Direct Mongo access for domain reads/writes 
2. Using Mongo `_id` as subject identity 
3. Constructing collection names from type strings 
4. Storing expansion results as authoritative records 
5. Copying related payloads onto sources 
6. Writing root `associated*` 
7. Writing relationship sibling content as SoT 
8. Creating abstract records / abstract collections 
9. Flattening composition incorrectly 
10. Assuming one revision per subject 
11. Blind writes without preconditions 
12. Changing discriminator in place 
13. Treating `agentIds` as data authorization filters 
14. Placing credentials in data or provenance 
15. Retrying stale writes unchanged 
16. Depending on obsolete Explorer / Hippox / associator APIs 
17. Using `fieldstone` / `neo` orgs as acceptance fixtures 
18. Letting intelligence proposals auto-install 
19. Decoding or forging opaque cursors 
20. Confusing operational ledgers with subject content 

---

## 23. Worked examples (ops / `sandbox*`)

All examples assume:

```bash
ORG=sandboxabc123
AGENTS=ops
BASE=http://127.0.0.1:5100
HDR=(-H "x-memorix-org-id: $ORG" -H "x-memorix-agent-ids: $AGENTS")
```

### 1. Configure a client

See chapter 2 — `baseUrl` + `orgId` + `agentIds: ["opx"]`.

### 2. Discover effective metadata

```bash
curl -sS "${HDR[@]}" "$BASE/api/metadata/kinds" | head
```

### 3. Read a snapshot (WI-100)

```bash
curl -sS "${HDR[@]}" \
 "$BASE/api/data/content?objectType=work-items&contentType=snapshots&id=wi-100"
```

### 4. Read discriminated analysis

```bash
curl -sS "${HDR[@]}" \
 "$BASE/api/data/content?objectType=work-items&contentType=analysis&id=wi-100&discriminator=capacity"
```

### 5. List / filter / sort / page

```bash
curl -sS "${HDR[@]}" \
 "$BASE/api/data/content?objectType=work-items&contentType=snapshots&limit=50"
# then: &cursor="$NEXT" until pageInfo.nextCursor is empty
```

### 6. Compose a subject

```bash
curl -sS -X POST "${HDR[@]}" \
 -H "content-type: application/json" \
 -d '{"recordId":"wi-100","explicit":true,"contentTypes":["snapshots","workflow","analysis","decisions"]}' \
 "$BASE/api/data/compose"
```

### 7. List People

```bash
curl -sS "${HDR[@]}" \
 "$BASE/api/data/abstract?abstractType=People&limit=50"
```

### 8. Patch People.title (Alex)

Use abstract reverse-write with concrete revision from GET (chapter 12).

### 9. Add with `absent`

Create PB-2 knowledge/snapshot content only if missing — precondition `absent` → revision `1`.

### 10. Patch with exact revision

Read WI-100 snapshot → patch `data.status` with that revision.

### 11. Handle stale revision

Two editors: first succeeds (`1→2`); second with `expectedRevision: 1` gets conflict → re-read → retry at `2`.

### 12. Read relationships

Query links for Alex / WI-100 via `/api/relationships` or content get with include.

### 13. Expand a target

Request expansion; render current WI-100 snapshot from the virtual wrapper — do not save it onto Alex.

### 14. Handle unresolved target

If `targetStatus: "unresolved"`, show a gap in the UI; optionally retry later after materialization.

### 15. Run Memory pull

Start/inspect Memory pull with `credentialRef` only; inspect quarantine on malformed items.

### 16. Run / retry pipeline

Start a run; on partial failure retry the failed step — not a blind full rerun.

### 17. Retrieve artifact

GET artifact by id for the **same** org; treat as operational evidence, not subject content.

### 18. Edit workflow

PATCH `wi-100` workflow sibling with exact revision (chapter 16).

### 19. Review intelligence proposal

List proposals; display diff; **do not** auto-install — human install path only.

```ts
async function memorixFetch(path: string, init: RequestInit = {}) {
 const res = await fetch(new URL(path, client.baseUrl), {
 ...init,
 headers: { ...scopeHeaders(client), ...(init.headers || {}) },
 });
 if (!res.ok) {
 const body = await res.text();
 throw Object.assign(new Error(body), { status: res.status });
 }
 return res.status === 204 ? null : res.json();
}
```

Exact operation IDs and bodies: running OpenAPI + package contract tests. Examples in CI should call the accepted service, not a mocked Mongo.

---

## 24. Client conformance notes

Any official client or SDK should prove:

- [ ] Scope serialization (`orgId` + plural `agentIds`)
- [ ] Rejection path for singular `agentId`
- [ ] `memorix-record/2` format-version handling
- [ ] Exact and discriminated addressing
- [ ] Revision preconditions on writes
- [ ] Stale conflict behavior (no mutation)
- [ ] Cursor opacity (no client decode)
- [ ] Composition shape (arrays per content type)
- [ ] Abstract union identity (concrete types retained)
- [ ] Relationship virtual wrapper semantics
- [ ] Unresolved relationship handling
- [ ] Structured error decoding
- [ ] Artifact retrieval scoped to org
- [ ] No secret logging
- [ ] No direct database assumptions

Generate SDKs only from the **accepted** OpenAPI contract. Hand-written conveniences must still pass the generated-contract and service integration suites.

### Source-of-truth rule

For client-facing claims, prefer this evidence chain:

1. OpenAPI path / operation ID 
2. Request/response schema component 
3. Service handler 
4. Canonical `@x12i/memorix-data` (or sibling package) call 
5. Contract / integration test 
6. Accepted gate 

If documentation conflicts with OpenAPI or accepted implementation, **list the contradiction and stop** — do not document guessed behavior.

OpenAPI: `GET /api/openapi.json` is the contract of record for operation IDs and schemas on a given deployment.

---

## 25. Quick decision tree (access method)

```text
Need one instance?
└─ GET /api/data/content (exact address)

Need siblings of one subject?
└─ POST /api/data/compose (explicit:true)

Need evidence / expected-vs-filled coverage?
└─ /api/data-journey/* (read-only; not subject content)

Need union across types?
└─ Abstract get/list (virtual)

Need neighbors?
└─ Relationships query / expand (four-field + current targets)

Need to change a field?
└─ patch / upsert with precondition — never blind overwrite

Need to land vendor JSON?
└─ Memory pull (+ credentialRef) — not ad-hoc raw inserts

Need to change metadata?
└─ Install/publish path — intelligence proposes only

Remote host?
└─ memorix-service HTTP only

UI?
└─ Studio (sole product UI) over the same APIs
```

```text
Need what a record means?
 → Format for Dummies
Need list/cursor/bulk depth?
 → Lists, Queries, Pagination
Need “which call for this product job?”
 → Data Access Patterns
Need links or source landing?
 → Relationships & Memory
Need ordered multi-step work?
 → Pipelines / Services
```

Task-oriented recipes continue in [Access patterns](../../04-data-access-patterns/developers/BOOK.md).

---

## 26. Glossary (client lens)

| Term | Client meaning |
|---|---|
| **Scope** | `orgId` + `agentIds[]` on every call |
| **Content address** | objectType + contentType + recordId (+ discriminator) |
| **Precondition** | `absent` or exact `revision` |
| **Compose** | Virtual multi-sibling read for one `recordId` |
| **Abstract** | Virtual union/projection — no storage collection |
| **Expansion** | Virtual current targets for four-field links |
| **Data plane** | Service `/api/data` + `@x12i/memorix-data` writer/reader |
| **Operational** | Runs, pulls, artifacts — not domain siblings |
| **credentialRef** | Only allowed secret handle on Memory APIs |

Full format glossary: [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md). Shared terms: [_shared/glossary.md](../../_shared/glossary.md).

---

## May / must-not (summary)

| May | Must not |
|---|---|
| Call `memorix-service` HTTP | Write domain data with Mongo drivers |
| Use `@x12i/memorix-data` in trusted process | Use singular `agentId` |
| Trigger verify/rebuild | Ad-hoc link PUT/DELETE |
| Cache metadata briefly | Hardcode abstract collections |
| Compose / expand explicitly | Persist expansions as SoT |
| Patch with exact revision | Blind overwrite / stale retry unchanged |
| Use `credentialRef` | Put secrets in bodies or provenance |
| Accept on fresh `sandbox*` + `opx` | Use `fieldstone` / `neo` as acceptance |

---

## Next reading

- [Lists, queries, pagination](../../03-lists-queries-pagination/developers/BOOK.md) — cursors, limits, bulk habits 
- [Access patterns decision guide](../../04-data-access-patterns/developers/BOOK.md) — which API for which job 
- [Metadata, agents, abstracts](../../05-metadata-agents-abstracts/developers/BOOK.md) — effective metadata depth 
- [Relationships and Memory](../../06-relationships-and-memory/developers/BOOK.md) — links and ingestion 
- [Services](../../07-services/developers/BOOK.md) — composition root and Studio 
- [Migration & troubleshooting](../../13-migration-troubleshooting/developers/BOOK.md) — conflicts and recovery 

HTTP overview: [`documentation/http-api.md`](../../../documentation/http-api.md) · Hands-on: [`documentation/tutorials/02-first-read-write.md`](../../../documentation/tutorials/02-first-read-write.md).

---

## Writing rules this ebook follows

- Mental model and scope before endpoints.
- Ops journey throughout (`Alex`, `WI-100`, `PB-2`; fresh `sandbox*` + `agentIds: ["opx"]`); never `fieldstone` / `neo` as acceptance.
- Stored / virtual / operational labeled clearly.
- Sole HTTP = `memorix-service`; sole product UI = Studio; no direct Mongo; four-field links; virtual abstracts.
- Authoring-brief companion JSON catalogs are **not** shipped — error tables, examples, and conformance live in this prose.
- “Why” beside important rules; OpenAPI remains path/schema authority.

*End of Memorix Runtime Data Client Guide (Developers).*
