# Memorix Platform Overview — Developers

**Audience:** Engineers integrating another product with Memorix (HTTP API or `@x12i/*` packages). 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)

---

## Install (start here)

```bash
# Capability SDK — primary developer entry (pipelines + workers + authoring)
npm install @x12i/memorix-sdk

# Knowledge SDK for agents and tooling — devDependency only (not a production runtime)
npm i -D @x12i/memorix-docs
```

**Memorix Capability SDK** (`@x12i/memorix-sdk`) is the productized integration path: invoke pipelines hosted by `memorix-service` and implement the custom capabilities those pipelines call. It re-exports `@x12i/memorix-client` (canonical HTTP) and adds `/worker`, `/authoring`, and `/testing`. It does **not** re-host the pipeline runtime, Mongo, or ledger.
---

## How to read this guide

1. Start with **install** above, then the **central mental model** — every later ebook builds from it.
2. Use the **architecture** and **API families** chapters when wiring a host app.
3. Use the **package matrix** to decide HTTP vs in-process libraries.
4. Labels used throughout the library:
 - **Stored** — persisted subject content or relationship links
 - **Virtual / calculated** — composed, expanded, or projected at read time
 - **Operational** — runs, ledgers, artifacts, quarantines (not ordinary subject content)

---

## The central mental model

Memorix is a **descriptor-driven data platform**.

> **One kind of content about one stable subject** — composed by `recordId`, navigated by four-field relationships, projected by virtual abstracts.

| Idea | Meaning |
|---|---|
| Subject | The stable thing (`WI-100`, employee Alex) |
| Content | One kind of information *about* that subject (snapshot, workflow, analysis, …) |
| Metadata | Declares object types, content types, abstracts, relationships, views, services, pipelines |
| Runtime data | Stored as `memorix-record/2` documents |
| Scope | Every request names a data universe (`orgId` = tenant, e.g. fresh `sandbox*`) and effective metadata (`agentIds[]`, e.g. `opx`) — agent is **not** part of the org name |

Integrators never invent list columns or write shapes in the host. They load metadata, then read/write through the supported boundary.

Authoring follows **three sides**: **A** vocabulary (types/abstracts/relationship defs) → **B** services (only if needed) → **C** data plane + Memory + pipelines. See [Getting started — three sides](../../14-getting-started-and-tutorials/developers/BOOK.md).

**Published npm lineup:** see each package’s `package.json` (service **3.6.0**, SDK **1.1.0**, engines **3.0.2+**). Practical install matrix: [documentation/packages](../../../documentation/packages/README.md).

---

## 1. What Memorix is

### The problem it solves

Host products need one place to:

- store many kinds of content about the same subject without flattening them into one blob,
- relate different subjects without copying neighbor payloads,
- project unified “views” (people, knowable entities) without separate databases,
- ingest external sources faithfully, then promote them through pipelines,
- operate runs, reviews, and intelligence proposals with human control.

Memorix answers that with one envelope (`memorix-record/2`), one HTTP service, and one Studio UI.

### One service + one Studio

| Surface | Role |
|---|---|
| `@x12i/memorix-service` | Sole HTTP API (`GET /api/openapi.json`) |
| `@x12i/memorix-studio` | Sole UI (Design · Operate · Explore) — service-only client |
| `@x12i/memorix-*` (16 survivors) | Installable libraries behind the service |
| `@x12i/memorix-opx-pack` | Permanent opx acceptance pack + fixture source |

There is no second product API and no alternate operator UI. Host apps that need a human surface either embed Studio patterns or deep-link operators into Studio.

### Who uses what

| You are… | Primary surface | Install packages? |
|---|---|---|
| Remote product / integrator | `@x12i/memorix-sdk` → `memorix-service` HTTP | **Yes — `@x12i/memorix-sdk`** (or raw HTTP) |
| Called service / worker | `@x12i/memorix-sdk/worker` | **Yes — `@x12i/memorix-sdk`** |
| Operator / PM / builder | `memorix-studio` | Run from monorepo; not an app dependency |
| Platform engineer | Monorepo + in-process libraries | Yes, inside trusted boundary |
| Acceptance / demo | opx-pack + dedicated ops org | `memorix-opx-pack` locally |
### Four tiers

| Tier | Role |
|---|---|
| **1 — Platform** | Engines + service + Studio (`@x12i/memorix-*`) |
| **2 — Instance metadata** | What *this* org/agents know how to run |
| **3 — Instance data** | Records, links, operational ledgers |
| **4 — Packs** | Fixtures, connectors, sample sources (e.g. opx-pack) |

Product vocabulary belongs in **tier 2/4**, never hard-coded into tier-1 engines.

---

## 2. Architecture

```mermaid
flowchart TB
 YourApp[Your solution] --> Service[memorix-service]
 Studio[memorix-studio] --> Service
 Service --> MD[metadata]
 Service --> Data[memorix-data]
 Service --> Rel[relationships]
 Service --> Mem[memory]
 Service --> Pipe[pipeline]
 Service --> Intel[intelligence]
 Service --> Wf[workflow]
 Data --> Mongo[(Mongo)]
```

See also [_shared/diagrams/platform-planes.md](../../_shared/diagrams/platform-planes.md) and [diagrams/surfaces.md](../diagrams/surfaces.md).

### How packages connect

```mermaid
flowchart TB
 App[Your solution] --> Svc[memorix-service]
 Studio[memorix-studio] --> Svc
 Svc --> Meta[metadata + runtime]
 Svc --> DataPlane[memorix-data]
 Svc --> RelEng[relationships]
 Svc --> MemEng[memory]
 Svc --> PipeEng[pipeline]
 Svc --> IntelEng[intelligence]
 Fmt[format] --> DataPlane
 Map[mapping] --> PipeEng
 DataPlane --> Mongo[(Mongo)]
 RelEng --> Store[relationship-store]
 PipeEng --> PipeRt[pipeline-runtime]
 MemEng --> DataPlane
 PipeEng --> DataPlane
 PipeEng --> RelEng
 IntelEng -.->|proposes| Meta
```

### Request lifecycle

1. Client sends `x-memorix-org-id` + `x-memorix-agent-ids`.
2. Service resolves **effective metadata** for that agent set.
3. The requested engine (data, relationships, memory, pipelines, …) runs against scoped Mongo.
4. Response may include composition and/or relationship expansion (virtual at read time).

### Ingest path (opx journey)

```text
External source (opx-source)
 → Memory pull lands exact raw payload (*-raw)
 → Pipeline maps / validates / writes subject content
 → Relationship engine materializes navigation links
 → Explore / host apps see composition + links (never copied payloads)
```

Example subjects in the permanent narrative: employee **Alex**, work item **WI-100**, playbook **PB-2**. See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).

### Trusted writers

| Concern | Writer |
|---|---|
| Subject content | `memorix-data` (via service HTTP) |
| Links | `memorix-relationships` only |
| Raw landing | `memorix-memory` → data plane |
| Metadata install | Explicit metadata-runtime / HTTP — **not** intelligence |

---

## 3. Scope on every request

Two orthogonal headers. Singular `agentId` is **rejected**.

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

| Header | Selects |
|---|---|
| `orgId` | **Data** universe (records, links, operational ledgers) |
| `agentIds[]` | **Effective metadata** (multi-agent inheritance) |

```mermaid
flowchart LR
 Req[Request] --> Org[orgId → data DB]
 Req --> Ag[agentIds → effective metadata]
```

DB naming is owned by `memorix-db-router`. Do not invent database names from `MONGO_URI` path segments in host apps.

**Acceptance rule:** always use a fresh `sandbox*` organization with `agentIds: ["opx"]`. Never use live/legacy customer orgs (`fieldstone`, `neo`, …) for drills.

Studio sets the same scope in the scope bar:

![Scope bar](../screenshots/01-isolated-workspace-scope.png)

---

## 4. API families

Base: running `memorix-service`. OpenAPI: `GET /api/openapi.json`.

| Prefix | Purpose |
|---|---|
| `/api/metadata` | Agents, types, abstracts, install/publish, optional pack versions, effective resolution |
| `/api/data` | Content get/list/compose, abstract get/list/patch, writes |
| `/api/relationships` | Verify/rebuild/query (no ad-hoc link PUT/DELETE) |
| `/api/memory` | Pulls, cursors, quarantine (`credentialRef` only for secrets) |
| `/api/pipelines` | Definitions, runs, retries, artifacts |
| `/api/intelligence` | Profiles and proposals (never auto-installs) |
| `/api/workflow` | Workflow sibling content + assignments |
| `/api/operations` | Operational health / ops helpers |

### Writes

Require scope + revision precondition (`absent` or exact `revision`). Stale revision → conflict (`409`).

### Prefer HTTP over libraries

Remote hosts should call **service HTTP**. Install `@x12i/memorix-data` / relationships / pipeline only inside the same trusted process boundary as the platform. Never write domain records with raw Mongo drivers.

Deep dive: [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md) · [Data Access Patterns](../../04-data-access-patterns/developers/BOOK.md).

---

## 5. Packages (when to use what)

All of the packages below publish as **`@x12i/memorix-*@3.0.2+`** (Capability SDK `@x12i/memorix-sdk@1.0.0+`). HTTP compliance kits (`ports-manager`, `api-live-view`, `core-service`) are separate `@x12i/*` packages.

| Package | Integrator use |
|---|---|
| **`memorix-sdk`** | **Primary developer edge** — `/client` (pipelines + Explore + checkpoints + raw + `commitPage` + grants), `/worker`, `/authoring`, `/testing` |
| `memorix-client` | Canonical HTTP foundation (re-exported by SDK `/client`); keep for existing installs |
| `memorix-format` | Validate / migrate `memorix-record/2` offline |
| `memorix-metadata` | Declarative contracts + abstract unions |
| `memorix-metadata-runtime` | Install / effective metadata client (trusted boundary) |
| `memorix-mapping` | Deterministic mapping AST execution |
| `memorix-data` | Read/write/compose/abstract (preferred library behind service) |
| `memorix-relationship-store` | Link storage contract (engine-internal; not for ad-hoc writes) |
| `memorix-relationships` | Trusted relationship engine |
| `memorix-memory` | Source pull → `*-raw` landing |
| `memorix-connector-sdk` | Connector Framework authoring (`memorix-connector/1`) |
| `memorix-connector-refs` | Reference connector patterns + APS cert |
| `xml-api-helper` | Thin XML helpers for connectors (`@x12i/xml-api-helper`) |
| `memorix-pipeline` | Pipeline definitions and execution |
| `memorix-pipeline-runtime` | Run/attempt/artifact ledgers |
| `memorix-intelligence` | Structural profiling + proposals |
| `memorix-service` | HTTP composition root |
| `memorix-studio` | Product UI |
| `memorix-opx-pack` | Ops metadata + fixtures pattern |
| `memorix-db-router` | Org/agent DB naming |
| `memorix-mongo` | Mongo helpers used by data plane |
| `memorix-knowx-pack` | First-party KnowX agent pack (tier 4) |

**Two “abstracts” packages:** platform virtual unions are `@x12i/memorix-metadata`. `@x12i/memorix-abstracts@0.1.0` is Map-1 / acquisition envelopes for companion workers — do not install it for Studio abstracts.

**Magit** versions metadata packs (channels, release sets). Memorix embeds `@x12i/magit@2.14.0`. Operators: [typed-store runbook](../../../documentation/magit-typed-store-runbook.md). Public use case: [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com). Studio and remotes use HTTP only — never import Magit in a browser.

### Decision tree — HTTP vs package

```text
Remote host / another product?
 └─ Yes → npm i @x12i/memorix-sdk (or call memorix-service HTTP)
Implement a called service / worker?
 └─ Yes → @x12i/memorix-sdk/worker (+ core-service compliance)
Same trusted process as the platform?
 └─ Yes → may use memorix-data / metadata-runtime / engines in-process
Need to mutate domain content?
 └─ Always through data plane (service or memorix-data) — never raw Mongo
Need to mutate relationship links?
 └─ Only via relationship engine APIs (verify/rebuild/materialize) — never ad-hoc PUT/DELETE
```
---

## 6. The opx mental path end to end

1. **Scope** — create/select fresh `sandbox*`, set `agentIds: ["opx"]`.
2. **Resolve metadata** — install opx pack; load types, views, pipelines for that scope.
3. **Write / read** — data plane (`/api/data`) for subject content.
4. **Ingest** — Memory lands exact raw → pipelines promote → relationships link.
5. **Operate** — verify/rebuild links, inspect runs, install proposed metadata (**human** confirm).

Composition example: request all content about `WI-100` and receive siblings (snapshot, workflow, analyses) without flattening them into one document.

![Composed subject](../screenshots/10-composed-subject.png)

Agent inheritance (Design) selects which metadata definitions contribute to effective resolution:

![Agents inheritance](../screenshots/02-agents-inheritance.png)

---

## 7. Local stack (quick start)

From the monorepo after workspace install:

```bash
node scripts/dev-stack.mjs
# opens browser tabs: stack status, /_live views, Studio
# use --no-open to skip browser tabs
```

| Surface | Default URL |
|---|---|
| Studio | http://127.0.0.1:5101/ |
| Stack status | http://127.0.0.1:5103/ (hub — not Studio; links to each `/_live`) |
| Service live view | http://127.0.0.1:5100/_live (`@x12i/api-live-view` via `@x12i/core-service`) |
| Service OpenAPI | http://127.0.0.1:5100/api/openapi.json |
| Service health | http://127.0.0.1:5100/health |
| Opx-source live / health | http://127.0.0.1:5102/_live · `/health` |

Ports: Memorix zone **5100–5119** (even = API, odd = UI) from [`@x12i/ports-manager`](../../ports-manager/). Avoid **5000/7000** (macOS AirPlay). Quarantine **5000–5099**. How-to for new HTTP workers: [Building Services — HTTP process compliance](../../07-services/developers/BOOK.md#http-process-compliance-local-services). Remote data clients call `/api/*` only — do not install ports kits.

```bash
curl -sS \
 -H 'x-memorix-org-id: sandbox-demo' \
 -H 'x-memorix-agent-ids: opx' \
 http://127.0.0.1:5100/api/openapi.json
```

What to install in *your* app:

```bash
# Default remote host: nothing required for HTTP
npm install @x12i/memorix-format@^3.0.1 # optional offline validate/migrate

# Trusted platform process only:
npm install @x12i/memorix-data@^3.0.1 @x12i/memorix-metadata-runtime@^3.0.1

# New HTTP services in x12i/exellix (bind a port):
npm install @x12i/core-service
```

---

## 8. Hard product rules (integrator checklist)

These invariants apply to every integration, acceptance example, and ebook:

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]`.
2. Permanent narrative is non-cyber **ops** (employees, work-items, procedures).
3. Relationships are four-field links only — no root `associated*` storage, no copied payloads.
4. Abstracts are virtual projections — no abstract collections / abstract `recordId`.
5. KnowX is one content type + `data.kind` (`NODE` | `EDGE`) + abstract `Content` (not `KnowXEntity`).
6. Provenance (`docHash` + `SourceSpan`) is mandatory for KnowX; `epistemic.state` ≠ extraction confidence.
7. Deterministic fixtures only for acceptance — no live AI required.
8. Mutations go through the data plane (`memorix-service` / `@x12i/memorix-data`), never direct Mongo domain writes.

Full text: [HARD-RULES.md](../../HARD-RULES.md).

---

## 9. Forbidden (antipatterns)

- Direct Mongo mutation of domain content
- Copied `associated*` payloads on records
- Abstract collections / inventing an abstract `recordId` to write to
- Treating Studio as optional when operators need a UI — Studio is the sole UI
- Singular `agentId` headers
- Using live customer orgs as acceptance workspaces
- Letting intelligence auto-install metadata
- Ad-hoc relationship link PUT/DELETE outside the engine

---

## 10. Decision tree — which ebook next?

```text
Need the record envelope?
 → Format for Dummies
Need to call the API correctly?
 → Runtime Data Client
Need list/cursor/bulk semantics?
 → Lists, Queries, Pagination
Need “which call for this job?”
 → Data Access Patterns
Need agents / OT / CT / abstracts / mappings?
 → Metadata, Agents, Abstracts & Mappings
Need links or source landing?
 → Relationships & Memory
Need custom code / AI jobs?
 → Building Services
Need ordered multi-step work?
 → Building Pipelines
Need Studio / workflow siblings?
 → Workflow & Studio
Need profiling proposals?
 → Structural Intelligence
Need fixtures / harness?
 → Agent Packs & OpX
Need pack catalog / channels / release sets?
 → Magit typed-store runbook + https://sdk-usecase.magit.x12i.com
Building knowledge claims?
 → Building KnowX
Migrating or stuck?
 → Migration & Troubleshooting
```

### Recommended reading order

1. [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md)
2. [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md)
3. [Data Access Patterns](../../04-data-access-patterns/developers/BOOK.md)
4. Then topic books as your product needs them

### Glossary

Shared vocabulary: [_shared/glossary.md](../../_shared/glossary.md).

### Twin for Studio audiences

Builders who design and operate without API detail: [Builders version](../builders/BOOK.md).
