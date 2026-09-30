# Metadata, Agents, Abstracts & Mappings — Developers

**Audience:** Integrators authoring or consuming declarative Memorix metadata (packs, effective resolution, abstracts, mappings, custom kinds). 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-metadata`, `@x12i/memorix-metadata-runtime`, `@x12i/memorix-mapping`, `@x12i/memorix-opx-pack`, `@x12i/memorix-service`. 
**Prerequisites:** [Platform overview](../../00-platform-overview/developers/BOOK.md) · [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — metadata declares what the platform can run; data is separate.
2. Work chapters in order. Later chapters assume agents, object/content types, and abstracts.
3. Labels used throughout:
 - **Stored** — installed metadata items in the org metadata DB; subject records and links in data DBs
 - **Virtual / calculated** — effective metadata after inheritance; abstract projections; reverse-mapped patches
 - **Operational** — install/publish ledgers, intelligence proposals (not ordinary subject content)
4. Always drill in a fresh `sandbox*` org with `agentIds: ["opx"]`. Never use live/legacy customer orgs as acceptance.

---

## The central mental model

Metadata answers:

> **What kinds of subjects, content, views, transforms, and runs exist for this agent set — and how do they inherit?**

| Layer | Question it answers |
|---|---|
| Agent | Whose vocabulary and rules am I using? |
| Object type | What concrete kind of subject exists? |
| Content type | What kinds of content may that subject wear? |
| Abstract | Which virtual union / projection should callers read? |
| Mapping | How do fields transform deterministically? |
| Install | Which pack version is live for this org? |
| Save version | Record a pack snapshot (not live) when Magit versioning is enabled |

Runtime data (`memorix-record/2`) is **not** metadata. Metadata **describes** the shapes and engines; the data plane **stores** subjects. Abstracts are **virtual** — there is no abstract collection and no abstract `recordId`.

```text
Pack (declarative)
 → optional save version (not live; Magit-backed when enabled)
 → explicit install / publish
 → effective metadata for agentIds[]
 → drives views, writes, abstracts, pipelines, relationships
 → data plane addresses concrete types (or reverse-writes through abstracts)
```

Ops narrative subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**. Fixture source: `memorix-opx-pack` + localhost `opx-source`.

---

## 1. Packages and HTTP surface

| Package | Role |
|---|---|
| `@x12i/memorix-metadata` | Declarative contracts, multi-agent resolution, metadata-only abstract unions, custom-kind declarations |
| `@x12i/memorix-metadata-runtime` | Install + publish into an org; unified effective-metadata client |
| `@x12i/memorix-mapping` | Deterministic mapping AST + execution (raw → snapshot, abstract property maps, …) |
| `@x12i/memorix-opx-pack` | Permanent opx acceptance pack (agents, types, abstracts, mappings, sources, pipelines) |
| `@x12i/memorix-service` | HTTP `/api/metadata/*` — the remote boundary |

### When to install which package

| You are… | Prefer |
|---|---|
| Remote host app | HTTP `/api/metadata` only (optional `memorix-format` for record validation) |
| Pack author / platform | `memorix-metadata` contracts + examples |
| Installing a pack into an org | `memorix-metadata-runtime` or `/api/metadata/install` · `/api/metadata/publish` |
| Saving a pack version (not live) | `POST /api/metadata/versions` (Magit default-on with durable Mongo; `METADATA_MAGIT=0` disables) |
| Writing deterministic transforms | `memorix-mapping` (usually inside pipeline steps, not as a host dependency) |

### In-process pack authors (platform only)

Remote services and host apps should stay on HTTP. If you author or validate packs **inside** a trusted platform process, the package APIs are:

| Package | Typical APIs |
|---|---|
| `@x12i/memorix-metadata` | `validateMetadataPack`, `resolveEffectiveMetadata`, `fingerprintDefinition` |
| `@x12i/memorix-metadata-runtime` | `createMetadataClient`, `installMetadataPack` / publish helpers (see package README) |

HTTP remains the product boundary for anything outside that process. Do not pull these packages into a remote UI just to “skip the service.”

### Core HTTP routes

```http
GET /api/metadata/effective
GET /api/metadata/raw
GET /api/metadata/kinds
GET /api/metadata/kinds/{kind}
GET /api/metadata/definition?kind=…&id=…
GET /api/metadata/abstracts
POST /api/metadata/validate
POST /api/metadata/install
POST /api/metadata/publish
GET /api/metadata/packs
POST /api/metadata/versions
GET /api/metadata/versions?agentId=
```

#### Pack versions (Magit)

Pack versioning is **on by default** when the service has a **durable Mongo** metadata store (`METADATA_MAGIT=0` disables). The platform can save, stage proposals, list, diff, restore, and publish multi-agent release sets via Magit (`@x12i/magit`) **server-side only** — remote hosts and Studio never import Magit.

| Method | Path | Behavior |
|---|---|---|
| `POST` | `/api/metadata/versions` | Save a version from `pack` or `packId` + required `message`. **Not live**. |
| `GET` | `/api/metadata/versions?agentId=` | History of saved versions (+ HEAD). |
| `GET` | `/api/metadata/versions/:commit?agentId=` | Pack reconstructed at commit. |
| `POST` | `/api/metadata/diff` | Kind/id diff (`from`/`to`: commit, `live`, or `HEAD`). |
| `POST` | `/api/metadata/install` | When Magit is on, also saves a version; stamps ledger + agent-slot lineage. |
| `POST` | `/api/metadata/rollback` | Restore agent pack via Magit apply + rehydrate (`confirm` + `commit`). |
| `POST` | `/api/metadata/publish/plan` | Read-only promote plan + `planHash`. |
| `POST` | `/api/metadata/publish` | Named release + apply commit to live (stub replaced). |
| `GET` | `/api/metadata/raw?agentId=` | Includes `lineage` from latest ledger entry. |

If Magit is disabled or durable Mongo is missing → versioning routes return `503 MAGIT_UNAVAILABLE`. Install still works without Magit; `magitCommit` stays unset. Studio shows a top-of-page banner when versioning is not configured.

```http
POST /api/metadata/versions
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
Content-Type: application/json

{ "packId": "opx", "message": "catalog draft before install" }
```

```http
POST /api/metadata/install
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
Content-Type: application/json

{ "confirm": true, "packId": "opx", "versionMessage": "promote catalog draft" }
```

**Save version ≠ install.** Restore and publish require explicit `confirm:true`. **Checksum** is content integrity; **`magitCommit`** is the Magit version id. Studio Design surfaces expose **Save version**, **Versions** (compare / restore / publish), and optional install version messages — without Magit jargon. Multi-Mongo staging/production envs remain later.

Every request carries scope:

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

Singular `agentId` headers are rejected.

OpenAPI: `GET /api/openapi.json` on a running service.

---

## 2. Pack shape (`memorix-metadata/1`)

A pack is a declarative document (or folder of JSON fragments assembled into one). Conceptual top-level:

```text
agents[]
objectTypes[]
abstractTypes[]
abstractBindings[] # sometimes named bindings
relationshipDefinitions[]
mappings[]
views[]
writes[]
pipelines[]
sources[] / services[] / schedules[] / …
kindDeclarations[]
extensions{} # items keyed by custom kind id
```

Minimal sketch (opx-flavored):

```json
{
 "format": "memorix-metadata/1",
 "agentId": "opx",
 "version": "3.0.0-opx-example",
 "agents": [
 {
 "id": "opx",
 "name": "Operations",
 "parentId": null
 }
 ],
 "objectTypes": [
 {
 "id": "employees",
 "name": "Employees",
 "dataCategory": "entity",
 "contentTypes": [
 { "id": "raw" },
 { "id": "snapshots" }
 ]
 }
 ],
 "abstractTypes": [],
 "abstractBindings": [],
 "relationshipDefinitions": [],
 "mappings": [],
 "views": [],
 "writes": [],
 "kindDeclarations": [],
 "extensions": {}
}
```

**Why this shape:** one agent owns a vocabulary; object types declare concrete subjects; everything else (abstracts, relationships, pipelines) hangs off that vocabulary. Product words live in **tier 2/4** (instance metadata / packs), never hard-coded into tier-1 engines.

---

## 3. Agents and inheritance

### What an agent is

An agent is a **named metadata scope** — not a chatbot and not a user account. `opx` is the permanent parent agent for the opx journey. Child agents may inherit and override for project-specific packs.

Studio shows inheritance clearly:

![Agents inheritance](../screenshots/02-agents-inheritance.png)

### Ordered `agentIds[]` → effective metadata

The service resolves **effective metadata** from the ordered `agentIds[]` on the request:

```ts
// Conceptual
effective = resolveAgents(metadataStore, ["opx" /* , "project-opx", … */]);
```

Rules of thumb:

1. **Order matters.** Later agents override earlier ones for the same `(kind, id)`.
2. **Inheritance fills gaps.** A child that does not redefine `employees` still sees the parent’s `employees`.
3. **Effective ≠ raw.** `GET /api/metadata/raw` shows one agent’s stored items; `GET /api/metadata/effective` shows the resolved set for the whole `agentIds[]` list.
4. **Scope is orthogonal to data.** `orgId` selects the data universe; `agentIds[]` selects vocabulary. Same org can be queried with different agent sets.

### Ops parent agent

From `memorix-opx-pack`:

```json
{
 "id": "opx",
 "name": "Operations (generic parent)",
 "description": "Complete generic parent agent for ordinary operational work. Permanent Memorix acceptance pack.",
 "parentAgentId": null
}
```

Acceptance drills use:

| Field | Value |
|---|---|
| `orgId` | Fresh `sandbox*` (never a live customer org) |
| `agentIds` | `["opx"]` |

See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).

---

## 4. Object types and content types

Object types and content types are **declared in agent metadata**, not in `@x12i/memorix-format`. Format only freezes the envelope (`memorix-record/2`); metadata says which `objectType` / `contentType` pairs are legal for this agent.

![Object & content types](../screenshots/04-object-content-types.png)

### Concrete types in the opx pack

| Object type | Data category | Typical content types |
|---|---|---|
| `employees` | `entity` | `raw`, `snapshots`, `discovery`, `analysis`, … |
| `contractors` | `entity` | `raw`, `snapshots`, … |
| `work-items` | `entity` | `raw`, `snapshots`, `workflow`, `context`, `analysis`, `decisions`, … |
| `playbooks` | `knowledge` | `raw`, `snapshots`, … |
| `activity-events` | `event` | `raw`, `snapshots`, … |

### Required content types

An object type may mark a content type as **required** (`required: true`). That means subjects of this object type **should have** that content type. Always pair it with `requiredReason` — a short explanation of **why** (Studio rejects a required flag without a reason).

```json
{
  "id": "raw",
  "required": true,
  "requiredReason": "Landed provider-native payload; identity and lineage depend on it."
}
```

This is declarative metadata for authors and Studio — not a write-time enforcement gate in the data plane today. Do not confuse it with discriminator `required` (path must be present) or abstract-property `required` (must be bound on every member).

### Discriminators

Some content types allow **many instances** on the same subject. Metadata declares a discriminator path (for example `data.analysisType`). Format and data plane treat that as a sibling instance key — not a separate subject.

```json
{
 "id": "analysis",
 "discriminator": {
 "path": "data.analysisType",
 "required": false,
 "defaultValue": "delivery-risk"
 }
}
```

### What belongs where

| Concern | Home |
|---|---|
| Envelope fields (`recordId`, `revision`, …) | `@x12i/memorix-format` |
| Which object/content types exist | Agent metadata (`objectTypes[]`) |
| How UI lists columns | `views[]` (or a custom kind your client owns) |
| How write forms validate | `writes[]` |
| How fields rename | `mappings[]` |

Never fork tier-1 engines to hard-code “employees exist.” Declare them in the pack.

---

## 5. Abstracts — virtual unions only

Hard rule **#4:** abstracts are the agent vocabulary — virtual projections over concrete object-type members. **No** abstract collections, **no** abstract `recordId`. Names are domain nouns (`People`, `WorkItems`, `Content`), never product-branded.

![Abstracts & bindings](../screenshots/05-abstracts-bindings.png)

### Why abstracts exist

Callers often want “all people” without knowing whether a subject is an `employees` or `contractors` record. An abstract type (`People`) is a **union projection** over concrete bindings. Services speak only abstracts; writers always land on concrete members.

```text
People (abstract, virtual)
 ├─ employees (concrete) — snapshots via mapping
 └─ contractors (concrete) — snapshots via mapping
```

There is no `people` Mongo collection and no `recordId` namespace owned by the abstract.

### Abstract type (ops)

```json
{
 "id": "People",
 "name": "People",
 "meaning": "Employees and contractors who perform operational work",
 "category": "entity",
 "properties": [
 { "id": "title", "valueType": "string", "required": true },
 { "id": "role", "valueType": "string", "required": true },
 { "id": "lens", "valueType": "string", "required": false }
 ]
}
```

### Binding (union)

```json
{
 "id": "people-employees-contractors",
 "abstractType": "People",
 "concreteObjectTypes": ["employees", "contractors"],
 "union": true,
 "notes": "People = Employees ∪ Contractors. No abstract records exist.",
 "members": [
 {
 "objectType": "employees",
 "contentType": "snapshots",
 "properties": [
 {
 "abstractProperty": "title",
 "contentType": "snapshots",
 "mappingId": "opx-people-abstract-employees"
 }
 ]
 },
 {
 "objectType": "contractors",
 "contentType": "snapshots",
 "properties": [
 {
 "abstractProperty": "title",
 "contentType": "snapshots",
 "mappingId": "opx-people-abstract-contractors"
 }
 ]
 }
 ]
}
```

Studio Explore can list the union:

![People union](../screenshots/11-people-union.png)

### Reads vs writes

| Operation | API idea | Where it lands |
|---|---|---|
| List / get abstract | `listAbstract` / `getAbstract` (data plane) | Virtual projection over concrete stores |
| Patch abstract | `patchAbstract` | Reverse mapping → **one** concrete writer patch |
| Write concrete | ordinary data write | Concrete `objectType` + `contentType` |

```mermaid
flowchart LR
 Abs[Abstract People] --> Emp[employees]
 Abs --> Con[contractors]
 Patch[patchAbstract] --> Map[reverse mapping]
 Map --> Writer[concrete patch via memorix-data]
```

See also [diagrams/abstract-reverse-write.md](../diagrams/abstract-reverse-write.md).

### Reverse patch rules

1. The caller patches **abstract properties** (for example `title`).
2. Metadata bindings + mappings choose **which concrete object type** and **which content paths** receive the write.
3. Exactly **one** concrete writer target is selected for a given patch context (union members are not written in parallel as “abstract records”).
4. The data plane still enforces ordinary revision / concurrency rules on the concrete content.
5. If reverse mapping cannot resolve a unique writer, the patch fails — do not invent an abstract identity.

### What abstracts are not

- Not a second database
- Not a place to store relationship payloads
- Not a substitute for four-field relationship links
- Not auto-created when you invent a nice name in a host app — they must be declared and installed

---

## 6. Mappings — deterministic transforms

Package: `@x12i/memorix-mapping`.

Mappings are a **pure AST + executor** for field transforms. They are not pipelines, not services, and not relationship discovery.

### When to use a mapping

| Use mapping when… | Prefer something else when… |
|---|---|
| Raw → snapshot field renames | You need external I/O → **service** |
| Abstract property ↔ concrete path | You need ordered retries / ledgers → **pipeline** |
| Constant / path / reshape ops | You need to connect different `recordId`s → **relationship engine** |

### OpX example (source → raw)

Conceptual fragment from the opx pack style:

```json
{
 "id": "opx-source-employees-to-raw",
 "sourceId": "opx-source",
 "endpoint": "/employees",
 "objectType": "employees",
 "contentType": "raw",
 "mode": "knowledge",
 "map": {
 "recordId": { "op": "path", "path": "id", "required": true },
 "objectType": { "op": "constant", "value": "employees" },
 "data.displayName": { "op": "path", "path": "name", "required": true },
 "data.role": { "op": "path", "path": "role", "required": true }
 }
}
```

Pipeline **map** steps invoke the same deterministic core. Host apps rarely call `memorix-mapping` directly; they author mapping ids in metadata and let pipelines / abstract writers resolve them.

### Mapping vs intelligence

Intelligence may **propose** a mapping. Until a human (or explicit API client) **installs** that metadata, the mapping is not live. Deterministic execution never invents mappings at runtime from free-form prompts.

---

## 7. Views, writes, and the client effective-metadata pattern

Integrators should not invent list columns or write forms in the host. Load effective metadata, then drive UI from descriptors.

### Pattern

```text
1. Resolve effective metadata for (orgId, agentIds[])
2. Read views / writes / objectTypes / abstracts / custom kinds
3. Render UI columns and forms from those descriptors
4. Address data only with concrete types (or abstract reverse-write)
5. Never bypass the service with direct Mongo domain writes
```

Example client sketch:

```ts
const effective = await fetch("/api/metadata/effective", {
 headers: {
 "x-memorix-org-id": orgId, // sandbox…
 "x-memorix-agent-ids": "opx",
 },
}).then((r) => r.json());

const employeeSnapshotWrite = effective.writes.find(
 (w) => w.id === "opx-employees-snapshots",
);

// Drive form identity / required fields from employeeSnapshotWrite
// Then POST/PATCH via /api/data against objectType: "employees", contentType: "snapshots"
```

### Built-in views / writes vs custom kinds

Prefer built-in `views` and `writes` when the need is first-class Memorix shape or Studio-compatible UI composition. Use **custom kinds** (next chapter) when another client owns a descriptor vocabulary the platform should only store and resolve.

---

## 8. Built-in vs custom kinds

Platform engines understand a fixed set of **built-in** kinds, including:

`agents`, `object-types`, `abstract-types`, `abstract-bindings`, `relationships`, `mappings`, `views`, `writes`, `pipelines`, `sources`, `services`, `schedules`, … plus `kind-declarations`.

Clients that need product-specific descriptor families **declare** namespaced custom kinds instead of forking tier-1 code.

| Concern | How |
|---|---|
| Declare a kind | `kindDeclarations[]` — id like `acme.ui-tabs`, `name`, `schemaVersion`, optional `itemSchema` |
| Author items | `extensions["acme.ui-tabs"]` — each item needs `id` |
| Store / resolve | Same multi-agent inheritance as built-ins (`kind` + `id`) |
| Catalog | Built-ins keep fixed Catalox catalogs; custom items share `memorix-extensions` |
| Engines | **Do not** interpret custom kinds — data / relationships / pipelines ignore them |

**Kind id rules:**

- Dotted lowercase namespace (`acme.ui-tabs`)
- Not a built-in id
- Not a forbidden operational id (`pipeline-runs`, `leases`, …)

### Worked example

Pack fragment (see also [`memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json`](../../../memorix-metadata/examples/custom-kinds/acme-ui-tabs.pack.json)):

```json
{
 "kindDeclarations": [
 {
 "id": "acme.ui-tabs",
 "name": "UI Tabs",
 "description": "Client-owned tab layouts for object detail screens (store/resolve only).",
 "schemaVersion": "acme.uiTabs.v1",
 "itemSchema": {
 "type": "object",
 "required": ["id", "title", "objectType"],
 "properties": {
 "id": { "type": "string" },
 "title": { "type": "string" },
 "objectType": { "type": "string" },
 "tabs": { "type": "array" }
 }
 }
 }
 ],
 "extensions": {
 "acme.ui-tabs": [
 {
 "id": "employee-detail",
 "title": "Employee detail",
 "objectType": "employees",
 "schemaVersion": "acme.uiTabs.v1",
 "tabs": [
 { "id": "overview", "label": "Overview" },
 { "id": "history", "label": "History" }
 ]
 }
 ]
 }
}
```

### HTTP for kinds

```http
GET /api/metadata/kinds
GET /api/metadata/kinds/acme.ui-tabs
GET /api/metadata/definition?kind=acme.ui-tabs&id=employee-detail
```

`GET /api/metadata/kinds` returns `builtIn` registry rows plus effective `custom` kind-declarations for the scope. Studio browsing for custom kinds may lag the API — treat HTTP as the source of truth today.

---

## 9. Install and publish — never auto

Hard product behavior: **Intelligence may propose metadata. Install/publish is always an explicit human or API step.**

![Explicit metadata installation](../screenshots/19-explicit-metadata-installation.png)

### Why never auto-install

- Metadata changes change what engines will run next.
- Accidental install on a shared org is a production incident.
- Proposals can be wrong, incomplete, or unsafe — review is the product.

### What install does / does not

| Install **does** | Install **does not** |
|---|---|
| Write agents, object/content types, abstracts, relationship definitions, sources, services, pipelines, views/writes into the **org metadata DB** | Create subject records (Alex, WI-100, PB-2, …) |
| Change **effective metadata** for the scoped `agentIds[]` | Pull Memory or run pipelines |
| Make vocabulary legal for `/api/data` and Studio Design | Materialize relationship **instances** or seed subject DBs |
| Record install/publish ledgers (operational) | Replace the need for Operate / data-plane writes |

**One line:** install makes the vocabulary live; subject data still needs Memory/pipeline or `/api/data` writes.

### Routes

| Route | Meaning |
|---|---|
| `POST /api/metadata/validate` | Check a pack without making it live |
| `POST /api/metadata/install` | Install into the org metadata DB for the scoped agents |
| `POST /api/metadata/publish` | Publish / promote a validated set per product policy |
| `GET /api/metadata/packs` | List known packs |

`@x12i/memorix-metadata-runtime` is the in-process helper behind those routes. Host apps that only talk HTTP never need to import it.

### Ops acceptance flow

1. Start fresh `sandbox*` + `agentIds: ["opx"]`.
2. Validate the opx pack (or the subset you are changing).
3. Install explicitly.
4. Fetch `/api/metadata/effective` and confirm `People`, `work-items`, relationship definitions, sources.
5. Only then run Memory / pipelines / relationship verify.

If an intelligence proposal looks wrong, **reject it**. Do not install “to see what happens” on a shared org.

Full propose / profile / artifact flow (how proposals are produced and reviewed): [Structural Intelligence](../../10-intelligence/developers/BOOK.md). This book only owns the **install boundary**: proposals are never live until an explicit install/publish.

---

## 10. Ops narrative walkthrough

This chapter ties metadata to the permanent opx journey.

### Scope

```http
x-memorix-org-id: sandbox7
x-memorix-agent-ids: opx
```

### What the pack declares (subset)

| Kind | Examples |
|---|---|
| Agents | `opx` |
| Object types | `employees`, `contractors`, `work-items`, `playbooks`, `activity-events` |
| Abstracts | `People`, `WorkItems`, `Playbooks`, `ActivityEvents` |
| Relationships | `people-assigned-to-work-items`, `work-items-use-playbooks`, … |
| Sources | `opx-source` (`credentialRef`, localhost fixture) |
| Mappings | source → raw; abstract property maps |
| Pipelines | knowledge pull, context pull, relationship build, analysis, workflow |

### Integrator checklist

1. **Effective metadata loads** for `opx` without errors.
2. **Object types** include employees and work-items with `raw` + `snapshots`.
3. **People** abstract lists both Alex (employee) and any contractor fixtures.
4. **`patchAbstract`** on a People title reverse-writes one concrete snapshot.
5. **Custom kinds** (if any) appear under `/api/metadata/kinds` and are ignored by engines.
6. **Install** was explicit — no intelligence auto-publish occurred.

### Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Empty effective metadata | Pack not installed / wrong agentIds | Install opx pack; check headers |
| Abstract list empty | Bindings missing or concrete content absent | Confirm bindings + seed/pull data |
| `patchAbstract` 4xx | Reverse mapping ambiguous or missing | Fix binding `mappingId` / writer target |
| Custom kind “does nothing” | Expected — engines ignore it | Consume in your client only |
| Proposal “already live” | Mistaken assumption | Proposals are not live until install |

---

## 11. Hard rules for metadata authors

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]` — never live customer orgs.
2. Permanent narrative is non-cyber **ops** (employees, work-items, procedures).
3. Abstracts are virtual only — no abstract collections / abstract `recordId`.
4. Object types live in agent metadata, not in format.
5. Custom kinds store/resolve only — engines do not execute them.
6. Install/publish is explicit — intelligence never auto-installs.
7. Mutations of subject data go through the data plane — never direct Mongo domain writes.
8. Deterministic fixtures only for acceptance — no live AI required.
9. Pack versioning is Magit in `memorix-service` only (default-on with durable Mongo; `METADATA_MAGIT=0` disables) — save/stage ≠ install; never invent parallel version stores.

Full list: [HARD-RULES.md](../../HARD-RULES.md).

---

## 12. What not to do

- Do not invent abstract `recordId`s or abstract Mongo collections.
- Do not put copied neighbor payloads into metadata “for convenience.”
- Do not fork `@x12i/memorix-format` to add product object types.
- Do not treat custom kinds as pipeline steps or relationship definitions.
- Do not auto-install intelligence proposals.
- Do not use live/legacy customer orgs as acceptance playgrounds.
- Do not present cyber/vuln narratives as the permanent product story.

---

## 13. Recommended next reading

| Next | Why |
|---|---|
| [Relationships & Memory (developers)](../../06-relationships-and-memory/developers/BOOK.md) | Four-field links + Memory raw landing consume this metadata |
| [Pipelines (developers)](../../08-pipelines/developers/BOOK.md) | Map/validate/write steps execute mappings and writers |
| [Services (developers)](../../07-services/developers/BOOK.md) | When a transform needs I/O instead of a pure mapping |
| [Structural Intelligence (developers)](../../10-intelligence/developers/BOOK.md) | Proposals, profiles, review — never auto-install |
| [Agent packs & ops (developers)](../../11-agent-packs-and-opx/developers/BOOK.md) | Pack authoring and opx-pack deep dive |
| [Builders twin](../builders/BOOK.md) | Studio Design screens and builder workflow |

Tutorial companion: [documentation/tutorials/03-metadata-and-abstracts.md](../../../documentation/tutorials/03-metadata-and-abstracts.md).

---

## Appendix A — Quick reference tables

### Packages

| Package | Install in host? |
|---|---|
| `memorix-metadata` | Only if authoring/resolving packs in-process |
| `memorix-metadata-runtime` | Trusted platform / install tooling |
| `memorix-mapping` | Usually inside platform pipelines, not remote hosts |
| HTTP `/api/metadata` | Preferred remote boundary |

### Abstract vs concrete

| | Abstract | Concrete |
|---|---|---|
| Identity | None (virtual) | `recordId` + objectType |
| Collection | No | Yes (via data plane / DB router) |
| Read | `getAbstract` / `listAbstract` | `getContent` / `listContent` |
| Write | `patchAbstract` → reverse map | Direct content write |

### Built-in vs custom kind

| | Built-in | Custom |
|---|---|---|
| Declared how | Platform registry | `kindDeclarations[]` |
| Items live where | Kind-specific catalogs | `extensions[kindId]` |
| Engines | Interpret | Ignore |
| Inheritance | Yes | Yes |

---

## Appendix B — Glossary (metadata-focused)

| Term | Meaning |
|---|---|
| Agent | Named metadata scope; inherits/overrides |
| Effective metadata | Resolved set for `agentIds[]` |
| Object type | Concrete subject kind (`employees`) |
| Content type | Kind of content about a subject (`snapshots`) |
| Abstract | Virtual union / projection over concrete types |
| Binding | Maps abstract properties to concrete members |
| Mapping | Deterministic field transform AST |
| Kind | Metadata family (`object-types`, `acme.ui-tabs`, …) |
| Install | Explicit step that makes a pack live for an org |
| Proposal | Intelligence suggestion — not live until installed |

Full glossary: [_shared/glossary.md](../../_shared/glossary.md).
