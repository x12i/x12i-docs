# Orient on Memorix

> **Use case id:** `orient-platform`
> **Goal:** Understand surfaces, packages, hard rules, and which ebook to open next.
> **Audiences:** developers, builders
> **Tags:** platform, start-here

## Reading path

1. **Platform Overview** (developers) → chapters: `the-central-mental-model`, `2-architecture`, `8-hard-product-rules-integrator-checklist`, `10-decision-tree-which-ebook-next`

## From: Platform Overview — The central mental model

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

## From: Platform Overview — 2. Architecture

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

## From: Platform Overview — 8. Hard product rules (integrator checklist)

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

## From: Platform Overview — 10. Decision tree — which ebook next?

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

## Also see

- **Platform Overview** (`00-platform-overview`) — Surfaces, packages, hard rules, and where to start — developers and builders twins.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
