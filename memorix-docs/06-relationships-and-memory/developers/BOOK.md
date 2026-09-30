# Relationships & Memory — Developers

**Audience:** Engineers working with four-field relationship links and source landing via Memory. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Packages:** `@x12i/memorix-relationships`, `@x12i/memorix-relationship-store`, `@x12i/memorix-memory`, `@x12i/memorix-data`, `@x12i/memorix-opx-pack`, `@x12i/memorix-service`. 
**Prerequisites:** [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) · [Metadata, Agents, Abstracts](../../05-metadata-agents-abstracts/developers/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central mental model** — Memory lands exact bytes; relationships navigate subjects; neither copies neighbor payloads.
2. Read **Memory** before **Relationships** if you are wiring ingest; reverse the order if you already have subject content.
3. Labels used throughout:
 - **Stored** — `*-raw` content; four-field relationship links; operational ledgers
 - **Virtual / calculated** — relationship expansion on read; composed subject views
 - **Operational** — memory-pull runs/cursors/quarantine; relationship job evidence (not ordinary subject content)
4. Always drill in a fresh `sandbox*` org with `agentIds: ["opx"]`. Never use live/legacy customer orgs as acceptance.

---

## The central mental model

Two complementary engines:

> **Memory remembers what the source said. Relationships remember who links to whom.**

| Concern | Package | Stored shape |
|---|---|---|
| Exact source landing | `@x12i/memorix-memory` | `<objectType>-raw` via data plane |
| Navigation between subjects | `@x12i/memorix-relationships` | Four-field link only |
| Link persistence | `@x12i/memorix-relationship-store` | Candidate C, org-scoped per data category |

Hard rules **#3** and **#8**:

- Relationships are **four-field links only** — no root `associated*` storage, no copied payloads.
- Mutations go through the data plane / trusted writers — never direct Mongo domain writes.

```text
opx-source (credentialRef)
 → Memory pull lands exact raw (*-raw)
 → Pipeline promotes to snapshots / siblings
 → Relationship engine discover → materialize → verify
 → Data reads may expand links virtually
```

See [diagrams/memory-to-links.md](../diagrams/memory-to-links.md).

Ops subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## 1. Packages and HTTP surface

| Package | Role |
|---|---|
| `@x12i/memorix-memory` | Scheduled / on-demand source pulls; lands exact provider payloads as raw |
| `@x12i/memorix-relationships` | **Only** trusted production writer of relationship links |
| `@x12i/memorix-relationship-store` | Logical link contract, deterministic ids, Candidate C Mongo adapter |
| `@x12i/memorix-data` | Writes raw/subject content; virtual relationship expansion on read |
| `@x12i/memorix-service` | HTTP `/api/memory/*`, `/api/relationships/*`, `/api/data/*` |

### Install guidance

| You are… | Memory | Relationships |
|---|---|---|
| Remote host app | HTTP `/api/memory` | HTTP `/api/relationships` (verify / rebuild / query) |
| Trusted platform | May install `memorix-memory` | May install `memorix-relationships` (sole writer) |
| Tests seeding links | — | Store `upsertBatch` only inside trusted tests — not product APIs |

### Scope headers

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

---

## 2. Memory — exact source landing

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

## 3. Relationships — four-field links only

**Trusted writer:** `@x12i/memorix-relationships` only. 
**Store:** `@x12i/memorix-relationship-store` (Candidate C, org-scoped per data category).

Hard rule **#3**: links remember endpoints and meaning — they never copy target payloads.

### The only stored link shape

```ts
{
 relationshipId: string; // deterministic
 relationshipDefinitionId: string; // which definition produced this link
 fromRecordId: string;
 toRecordId: string;
}
```

Nothing else belongs on the persisted link:

- No nested employee snapshots
- No job context blobs
- No revision copies of either side
- No `associated*` root buckets on subject records

Job context and revisions live in **operational evidence**, captured via data-plane expansion when the engine needs them — never denormalized onto the link.

### Why four fields

Older shapes nested full related records under `associated*`. That duplicated data, mixed navigation with evidence, and made writes unsafe. The new path:

```text
Same recordId → composition (siblings)
Different recordIds → relationship (four-field link)
```

### Definition (metadata) vs link (data)

| Layer | Example |
|---|---|
| Relationship **definition** (metadata) | `people-assigned-to-work-items` |
| Materialized **link** (data) | `{ relationshipId, relationshipDefinitionId, fromRecordId: "…Alex…", toRecordId: "wi-100" }` |

Definitions are authored in packs and installed with other metadata. Links are produced by the engine.

Studio Design shows definitions:

![Relationship definition](../screenshots/06-relationship-definition.png)

### Ops definitions (subset)

From `memorix-opx-pack`:

| Id | Meaning |
|---|---|
| `people-assigned-to-work-items` | Person assigned to perform a work item |
| `work-items-use-playbooks` | Work item follows reusable procedures |
| `activity-events-about-work-items` | Activity event reports progress on a work item |
| `work-items-depend-on-work-items` | Work item depends on another work item |
| `people-collaborate-with-people` | Two people collaborate (undirected) |

Example definition sketch:

```json
{
 "id": "people-assigned-to-work-items",
 "name": "People assigned to work items",
 "meaning": "A person (employee or contractor) is assigned to perform a work item",
 "directionality": "directed",
 "from": { "abstractType": "People", "property": "assignedWorkItems" },
 "to": { "abstractType": "WorkItems", "property": "assignedPeople" },
 "discoveryRules": [
 {
 "id": "from-source-assignee",
 "kind": "source-field",
 "sourcePath": "assigneeId",
 "notes": "opx-source work-items.assigneeId resolves across employees and contractors"
 }
 ]
}
```

Abstract endpoints (`People`, `WorkItems`) compile to concrete binding plans — the engine does not invent Cartesian products.

---

## 4. Engine lifecycle — discover / verify / rebuild / cleanup

The relationship engine owns a deliberate lifecycle. Product callers do **not** PUT/DELETE individual links.

### Responsibilities

1. **Compile** abstract relationship definitions → concrete binding plans.
2. **Discover** candidate links (bounded, non-Cartesian).
3. **Materialize** idempotent four-field links via the store.
4. **Verify** existing links against current definitions and subject content.
5. **Rebuild** a definition’s links when definitions or source evidence change.
6. **Cleanup** stale links for a definition according to policy.

Conceptual trusted call:

```ts
import { createRelationshipEngine } from "@x12i/memorix-relationships";

await engine.discoverAndMaterialize(scope, "people-assigned-to-work-items");
```

### HTTP surface

| Capability | Via |
|---|---|
| List definitions | `GET /api/relationships/definitions` (and related) |
| Verify / rebuild / query | `/api/relationships` operator routes |
| Ad-hoc link PUT/DELETE | **405** — forbidden for product callers |

There is:

- **No** public manual put/delete relationship API for product callers
- **No** auto-run on metadata change (installing a definition does not silently rewrite all links)
- **No** AI on the deterministic path

### Discover (bounded)

Discovery rules read evidence (often source fields on raw/snapshots) and resolve endpoints across concrete types that bind to the abstract sides.

Guarantees you should expect:

- Candidates are **bounded** — not “every person × every work item.”
- Unresolved targets are **first-class** (quarantined / reported), not silently invented.
- Repeated discover+materialize is **idempotent** for the same logical link (`relationshipId` is deterministic).

### Verify / rebuild / cleanup

| Operation | Intent |
|---|---|
| Verify | Compare materialized links to what discovery would produce now; report drift |
| Rebuild | Re-run discover+materialize for one definition; reconcile store |
| Cleanup | Remove stale links for one definition per policy |

Always operate **one definition at a time** unless a higher-level pipeline explicitly sequences multiple definitions.

### Pipeline pairing (ops)

The opx pack includes an explicit relationship pipeline pattern:

```text
relationship-discover → relationship-write → relationship-verify
```

Pipelines **invoke** the engine; they do not become a second link writer.

---

## 5. Reads — virtual expansion

`@x12i/memorix-data` can expand relationships **virtually** at read time:

```ts
// Conceptual read options
{
 relationships: {
 include: true,
 depth: 1,
 expandContentTypes: ["snapshots"], // optional projection of targets
 },
}
```

Rules:

- Expansion is **calculated** for the response — it does not paste payloads into stored links.
- Unresolved targets remain visible as unresolved (Studio shows this clearly).
- Expanding content types is a read convenience; writers still address concrete content separately.

![Link traversal / expansion](../screenshots/07-link-traversal-expansion.png)

![Unresolved relationship](../screenshots/08-unresolved-relationship.png)

### Composition vs relationship on read

| Same `recordId` | Different `recordId`s |
|---|---|
| Composition / siblings | Relationship expansion |
| `getContent` / compose APIs | `relationships.include` |
| Snapshot + workflow + analysis on WI-100 | Alex → WI-100 assignment link |

---

## 6. Opx narrative walkthrough

### Scope

```http
x-memorix-org-id: sandbox7
x-memorix-agent-ids: opx
```

### Happy path

1. **Metadata installed** for `opx` (sources, object types, relationship definitions).
2. **Memory knowledge pull** from `opx-source` using `credentialRef` → `employees-raw`, `work-items-raw`, …
3. **Pipeline promote** → snapshots for Alex, WI-100, PB-2, …
4. **Relationship discover/materialize** for `people-assigned-to-work-items` (and others as needed).
5. **Verify** the definition — no unexpected drift.
6. **Read** WI-100 or Alex with `relationships.include: true` — navigation only, no copied payloads.
7. If a target is missing, Explore shows **unresolved** — fix data or rebuild; do not hand-edit links.

### Integrator checklist

- [ ] Source uses `credentialRef`, not pasted secrets
- [ ] `*-raw` exists before you expect snapshots
- [ ] Snapshots exist on both sides before you expect links
- [ ] Relationship definition installed for the agent
- [ ] Links created via discover/materialize or Operate verify/rebuild — never ad-hoc PUT
- [ ] Expansion shows four-field navigation; unresolved list explained or empty
- [ ] No `associated*` blobs on subject records

### Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| 405 on link PUT/DELETE | Calling forbidden ad-hoc API | Use verify/rebuild/query only |
| Empty links after promote | Discovery not run / wrong definition id | Run discover+materialize for that definition |
| Unresolved targets | Missing subject content or bad source ids | Seed/fix data; rebuild |
| Cartesian explosion fear | Misread discovery | Confirm bounded rules; report if unbounded |
| Secrets in quarantine | Credential misuse | Switch to `credentialRef` |

Tutorial companion: [documentation/tutorials/05-relationships.md](../../../documentation/tutorials/05-relationships.md).

---

## 7. Store details (Candidate C)

Product callers should not depend on Mongo collection names. For platform engineers:

- Links are org-scoped and separated by data category as implemented by the Candidate C adapter.
- `relationshipId` is **deterministic** from definition + endpoints (and engine identity rules).
- The in-memory oracle exists for tests; production path is Mongo via the store adapter.
- Seeding via `upsertBatch` is for **trusted tests**, not for host apps.

If you find yourself designing a “manual link editor” for operators, stop — expose verify/rebuild/cleanup and unresolved diagnostics instead.

---

## 8. How Memory and Relationships relate to other planes

```mermaid
flowchart TB
 Meta[Metadata: sources + relationship definitions]
 Mem[Memory: raw landing]
 Pipe[Pipelines: promote / map / validate]
 Rel[Relationship engine]
 Data[Data plane reads/writes]
 Meta --> Mem
 Meta --> Rel
 Mem --> Data
 Pipe --> Data
 Pipe --> Rel
 Rel --> Store[relationship-store]
 Data --> Expand[virtual expansion]
 Store --> Expand
```

| Plane | Owns |
|---|---|
| Metadata | Source defs, relationship defs, mappings |
| Memory | Exact raw landing + pull ledgers |
| Pipeline | Promote, analysis, ordered relationship jobs |
| Relationships | Discover/materialize/verify/rebuild/cleanup |
| Data | Subject content + virtual expansion |
| Intelligence | May propose defs — never auto-install; never write links |

---

## 9. Hard rules (relationships & memory)

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]`.
2. Permanent narrative is non-cyber **ops**.
3. Relationships are **four-field links only** — no `associated*` storage, no copied payloads.
4. Abstracts stay virtual — relationship definitions may *reference* abstracts; links still store concrete `recordId`s.
5. Mutations go through the data plane / trusted writers — never direct Mongo domain writes.
6. Memory secrets via **`credentialRef` only**.
7. Memory stops at raw — no promote / analysis / relationship discovery inside Memory.
8. No ad-hoc product link PUT/DELETE (**405**).
9. Deterministic fixtures only for acceptance — no live AI required.

Full list: [HARD-RULES.md](../../HARD-RULES.md).

---

## 10. What not to do

- Do not PUT/DELETE product links by hand.
- Do not copy related payloads onto source records “for the UI.”
- Do not auto-run relationship rebuild on every metadata save without an explicit Operate/API action.
- Do not put raw secrets in Memory pull bodies.
- Do not expect Memory to emit snapshots.
- Do not treat unresolved links as silent successes — surface them.
- Do not use live/legacy customer orgs as acceptance playgrounds.
- Do not invent a second graph database beside Memorix links + KnowX content.

---

## 11. Recommended next reading

| Next | Why |
|---|---|
| [Pipelines (developers)](../../08-pipelines/developers/BOOK.md) | Promote raw → snapshots; sequence relationship jobs |
| [Services (developers)](../../07-services/developers/BOOK.md) | When connectors need custom I/O beyond Memory fixtures |
| [KnowX (developers)](../../12-knowx/developers/BOOK.md) | Claims + provenance; materialize navigation from accepted edges |
| [Metadata (developers)](../../05-metadata-agents-abstracts/developers/BOOK.md) | Definitions, abstracts, install |
| [Builders twin](../builders/BOOK.md) | Studio Operate / Explore checklist |

---

## Appendix A — Quick reference

### Memory modes

| Mode | Retention | Stops at |
|---|---|---|
| `knowledge` | Persistent + content-hash dedup | `*-raw` |
| `context` | TTL / discard on work completion | `*-raw` |

### Relationship lifecycle verbs

| Verb | Product meaning |
|---|---|
| Discover | Find candidates from rules + evidence |
| Materialize | Upsert four-field links idempotently |
| Verify | Detect drift vs current discovery |
| Rebuild | Reconcile one definition’s links |
| Cleanup | Remove stale links for one definition |
| Expand | Virtual read-time navigation |

### Forbidden

| Action | Result |
|---|---|
| Ad-hoc link PUT/DELETE via service | **405** |
| Raw secrets in Memory bodies | Rejected |
| Direct Mongo domain writes | Forbidden (hard rule #8) |
| Copied `associated*` payloads | Forbidden (hard rule #3) |

---

## Appendix B — Glossary (this book)

| Term | Meaning |
|---|---|
| Memory | Collector that lands exact source payloads as raw |
| `credentialRef` | Indirection to a secret — never the secret itself |
| Knowledge mode | Persistent raw landing with content-hash dedup |
| Context mode | Work-scoped TTL raw landing |
| Relationship definition | Metadata describing how two abstract sides connect |
| Four-field link | `relationshipId`, `relationshipDefinitionId`, `fromRecordId`, `toRecordId` |
| Discover | Bounded candidate search |
| Expand | Virtual inclusion of links (and optional target content) on read |
| Unresolved | Link or candidate whose target subject is missing |

Full glossary: [_shared/glossary.md](../../_shared/glossary.md).
