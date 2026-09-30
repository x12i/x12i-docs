# Build KnowX claims with extract → associate pipeline

> **Use case id:** `knowx-claims-review`
> **Goal:** Install the knowx agent pack, run ingest-associate, and review NODE/EDGE claims with provenance (no live AI required).
> **Audiences:** developers
> **Tags:** knowx, provenance, services, pipeline

## Reading path

1. **Building KnowX** (developers) → chapters: `a-vocabulary`, `b-service-specs-memorix-contracts`, `c-pipeline-knowx-ingest-associate`, `d-install-and-sandbox-run`, `human-review-siblings`

## From: Building KnowX — A — Vocabulary

### A.1 Content type (platform-native)

`memorix-format` registers `knowx` and `confirmations`. Payload rules:

| Layer | Name | Stored? |
|---|---|---|
| Content type | `knowx` | Yes |
| Discriminator | `data.kind`: `NODE` \| `EDGE` | Inside `.data` |
| Abstract | `Content` | Virtual — documents + free-floating knowledge items (`content` OT) |
| Abstracts | `People` / `WorkItems` | Entity hosts for NODE facets |
| Forbidden | `KnowXEntity` / `KnowXNode` / `KnowXEdge` | No product-branded or split abstracts |

### A.2 Agent pack layout

Package: `@x12i/memorix-knowx-pack`

```text
metadata/
  agents/knowx.json          # parentAgentId: ops
  abstract-types.json        # People, WorkItems, Content
  abstract-bindings.json     # knowx-entity-union
  object-types.json          # employees/contractors/work-items overlays + assertions
  relationship-definitions.json
  services.json
  pipelines-and-sources.json
fixtures/knowx-activity-log.jsonl
src/knowx-services.ts        # deterministic stubs
```

Known pack id: `knowx` → `memorix-metadata/examples/knowx/normalized/pack.json` (explicit install only).

### A.3 Object types

| OT | Role |
|---|---|
| `employees` / `contractors` / `work-items` | Host OTs — knowx pack restates host OTs with CT `knowx` for NODE facets |
| `assertions` | Claim subjects — CTs `knowx` (required), `workflow`, `confirmations` |

NODE facets share the host `recordId`. EDGE claims get their own `recordId` on `assertions`.

### A.4 Relationships

| Id | Classification / use |
|---|---|
| `knowx-same-as` | **known** — matches existing claim |
| `knowx-supports` | Reinforces existing |
| `knowx-contradicts` | **contradicts** existing |
| `knowx-derived-from` | Derived from another claim |
| `knowx-edge-from` | EDGE → domain from-endpoint |
| `knowx-edge-to` | EDGE → domain to-endpoint |

Domain assignment links may still use ops `people-assigned-to-work-items` after human accept (operator flow).

### A.5 Provenance (mandatory)

```ts
type SourceSpan =
  | { jsonPath: string }
  | { lineStart: number; lineEnd: number }
  | { byteStart: number; byteEnd: number };

type KnowxProvenance = {
  sourceClass: "measured" | "inferred" | "asserted" | "imported";
  sources: Array<{
    docId: string;
    docType: string;
    docHash: string; // sha-256 of exact source bytes
    span: SourceSpan;
    retrievedAt: string;
  }>;
  extraction: {
    method: string;
    extractorId: string;
    confidence: number; // ≠ epistemic.state
  };
};
```

Missing provenance ⇒ reject writes / fail the extract step.

---

## From: Building KnowX — B — Service specs (Memorix contracts)

These are the Memorix-facing contracts. Implement real bodies against them; fixture stubs in `@x12i/memorix-knowx-pack` satisfy acceptance without live AI.

**Shared rules for all three**

- Capability class: `analyze` (pipeline `stepKind: "analyze"`).
- Invocation: `kind: "worker"` + `operation` matching the service id.
- **Must not** write Mongo, install metadata, or invent `associated*`.
- Scope headers: `orgId` + `agentIds` (use `["knowx"]`).
- Fail closed: return structured errors the pipeline can surface.

### B.1 `knowx-extract`

| | |
|---|---|
| **Role** | Turn text + knowledge source into KnowX drafts (NODE/EDGE), not yet classified. |
| **serviceId** | `knowx-extract` |
| **operation** | `knowx-extract` |
| **Inputs** | `text` — string to analyze; `knowledgeSource` — exact bytes or Memory DataRef + envelope (`docId`, `docType`, `retrievedAt`) |
| **Output** | `knowxDrafts: KnowxDraft[]` plus `docHash` of exact source bytes |
| **Draft shape** | `{ objectType, contentType: "knowx", recordId, data }` with `data.kind`, `provenance`, `epistemic`; EDGE also has `data.refs.{from,to,predicate}` |
| **Errors** | `MISSING_SOURCE`, `INVALID_SOURCE_BYTES`, `MISSING_PROVENANCE` |
| **Handoff** | Pipeline step `write-knowx` (`write-record`, `contentType: "knowx"`) consumes `knowxDrafts` |
| **Fixture stub** | `extractKnowxFromActivityLog` — parses `fixtures/knowx-activity-log.jsonl` → employee NODE, work-item NODE, `ASSERTION-99` EDGE |

### B.2 `knowx-associate-knowledge`

| | |
|---|---|
| **Role** | Classify drafts against existing KnowX scope: **known**, **novel**, **contradicts**; emit knowledge relationship plans. |
| **serviceId** | `knowx-associate-knowledge` |
| **operation** | `knowx-associate-knowledge` |
| **Inputs** | `drafts` — from extract (or already written knowx); `existingKnowx` — current `contentType=knowx` in scope |
| **Output** | `classification: { known[], novel[], contradicts[] }`; `relationshipPlans[]` |
| **Plan item** | `{ definitionId, from: { objectType, recordId }, to: { objectType, recordId }, reason? }` where `definitionId` ∈ `knowx-same-as` \| `knowx-supports` \| `knowx-contradicts` \| `knowx-derived-from` |
| **Errors** | `MISSING_DRAFTS`, `INVALID_CLASSIFICATION` |
| **Handoff** | Step `write-knowledge-links` (`relationship-write`) consumes `relationshipPlans` |
| **Fixture stub** | Same `objectType+recordId` → known + `knowx-same-as`; EDGE same endpoints different predicate → contradicts + `knowx-contradicts`; else novel |

### B.3 `knowx-associate-entities`

| | |
|---|---|
| **Role** | Associate **novel** KnowX (especially EDGE) to existing domain entities. |
| **serviceId** | `knowx-associate-entities` |
| **operation** | `knowx-associate-entities` |
| **Inputs** | `novelDrafts` — from classification.novel (resolve full drafts); `entityCatalog` — available entity endpoints / abstracts |
| **Output** | `entityRelationshipPlans[]` with `definitionId` ∈ `knowx-edge-from` \| `knowx-edge-to` (optional domain defs) |
| **Errors** | `MISSING_NOVEL`, `UNRESOLVED_ENDPOINT` |
| **Handoff** | Step `write-entity-links` (`relationship-write`) consumes `entityRelationshipPlans` |
| **Fixture stub** | For each novel EDGE, emit plans from `data.refs.from` / `data.refs.to` |

### B.4 Swap stub → real implementation

1. Keep the same `serviceId` / `operation` / output field names.
2. Bind your worker in the pipeline PortHandler registry (same pattern as other `analyze` services).
3. Return contract-shaped JSON; pipeline persist steps stay unchanged.
4. Keep a deterministic path for acceptance (fixture or golden inputs).

---

## From: Building KnowX — C — Pipeline `knowx-ingest-associate`

| Step id | kind | Binding |
|---|---|---|
| `extract` | `analyze` | `serviceId: knowx-extract` |
| `write-knowx` | `write-record` | `contentType: knowx` |
| `associate-knowledge` | `analyze` | `serviceId: knowx-associate-knowledge` |
| `write-knowledge-links` | `relationship-write` | plans → knowledge defs |
| `associate-entities` | `analyze` | `serviceId: knowx-associate-entities` |
| `write-entity-links` | `relationship-write` | plans → edge-from/to |

Optional later (operator-driven): `workflow` + `confirmations` before treating epistemic as `fact`; materialize domain links such as `people-assigned-to-work-items`.

Run evidence lives in the pipeline operational ledger — not in subject content.

---

## From: Building KnowX — D — Install and sandbox run

```bash
# 1) Install parent ops, then knowx (never auto-install)
POST /api/metadata/install  { "packId": "opx", "confirm": true }
POST /api/metadata/install  { "packId": "knowx", "confirm": true }

# 2) Scope — child agent collapses ops inheritance
X-Memorix-Org-Id: sandbox…
X-Memorix-Agent-Ids: knowx

# 3) Start pipeline with text + knowledge source inputs
POST /api/pipelines/start
{ "pipelineId": "knowx-ingest-associate", … }
```

Isolation: fresh `sandbox*` org; `beginIsolationSession({ agentIds: ["knowx"] })` when running KnowX acceptance. Default isolation remains `["opx"]`.

Package tests: `cd memorix-knowx-pack && npm test`.

---

## From: Building KnowX — Human review (siblings)

On assertion `recordId`:

- `knowx` — claim + provenance + epistemic  
- `workflow` — review assignment (`PUT /api/workflow`)  
- `confirmations` — accept/reject  

Accepted EDGE → optional domain relationship materialize (Explore / relationship APIs). Heavy JSON stays on the claim; links are navigation only.

---

## Also see

- **Relationships & Memory** (`06-relationships-and-memory`) — Exact Memory ingest and relationship engine links — never associated* payloads on records.
- **Building Pipelines** (`08-pipelines`) — Pipeline definition, step kinds, AI fail-closed, operations, and the complete opx tutorial.
- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
