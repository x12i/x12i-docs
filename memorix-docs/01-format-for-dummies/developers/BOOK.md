# Memorix Format for Dummies

**Audience:** Developers integrating solutions that read/write `memorix-record/2`. 
**Twin:** [Builders version](../builders/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense product documentation for the frozen `memorix-record/2` envelope.

---

## How to read this guide

1. Start with the **central explanation** below — everything else builds from it.
2. Work chapters in order; later chapters assume earlier ones.
3. Labels used throughout:
 - **Stored** — persisted subject content or relationship links
 - **Virtual / calculated** — composed, expanded, or projected at read time
 - **Operational** — runs, ledgers, artifacts, quarantines (not ordinary subject content)
4. Mongo storage keys and `_id` appear only as *internal* concerns — never as business identity.

---

## The central explanation

A Memorix record is:

> **One kind of content about one stable subject.**

| Field | Question it answers |
|---|---|
| `recordId` | Which subject is this about? |
| `objectType` | What concrete kind of subject is it? |
| `contentType` | What kind of content about the subject is this? |
| `dataCategory` | Which data universe stores it? |
| `revision` | Which current version of this content instance is this? |
| `.data` | What is this content’s actual payload? |

Everything else — composition, discriminators, relationships, Memory, abstracts, routing — builds from that model.

---

## 1. Memorix in five minutes

### What the format solves

Memorix needs one envelope that can hold:

- an employee snapshot,
- a work-item workflow,
- a raw connector payload,
- an analysis,
- a decision,

…without inventing a separate document system for each, and without copying related records into each other.

### Subject vs content about a subject

- **Subject** — the stable thing you talk about (`WI-100`, employee Alex).
- **Content** — one kind of information *about* that subject (snapshot, workflow, analysis…).

Same subject → same `recordId`. Different kinds of content → different `contentType` (siblings).

### Why every record is self-describing

You can open one JSON document and know: format version, subject, object type, content type, category, revision, human title/identifiers, payload, and system state — without joining external catalogs for the basics.

### Why copied associated payloads caused problems

Older shapes nested full related records (names, titles, nested payloads) under `associated*`. That:

- duplicated data that went stale,
- mixed navigation with evidence,
- made writes unsafe and migrations lossy.

**New rule:** links remember endpoints and meaning; they never copy target payloads.

### The new path

```text
External payload
 → raw content
 → snapshot / derived content
 → composition or relationships
 → retrieval / expansion
```

### One tiny complete record

```json
{
 "format": "memorix-record/2",
 "recordId": "wi-100",
 "revision": 1,
 "objectType": "work-items",
 "contentType": "snapshots",
 "dataCategory": "entity",
 "concept": {
 "title": "Prepare quarterly operations review",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
 },
 "data": {
 "status": "in-progress",
 "priority": "normal"
 },
 "_system": {
 "state": "active",
 "createdAt": "2026-01-10T10:00:00.000Z",
 "modifiedAt": "2026-01-10T10:00:00.000Z"
 }
}
```

**Why this shape:** one subject (`wi-100`), one content kind (`snapshots`), one payload under `.data`, no empty placeholder buckets.

---

## 2. Anatomy of `memorix-record/2`

```json
{
 "format": "memorix-record/2",
 "recordId": "WI-100",
 "revision": 1,
 "objectType": "work-items",
 "contentType": "snapshots",
 "dataCategory": "entity",
 "concept": {},
 "data": {},
 "_system": {}
}
```

*(The empty `{}` above are illustration only — real records must not ship empty optional buckets.)*

| Root | Meaning |
|---|---|
| `format` | Must be exactly `"memorix-record/2"`. |
| `recordId` | Stable subject identity (org-wide). |
| `revision` | Integer ≥ 1 for *this* content instance; starts at 1. |
| `objectType` | Concrete subject type (`work-items`, `employees`, …). |
| `contentType` | Kind of content (`snapshots`, `raw`, `workflow`, …). |
| `dataCategory` | Data universe: `entity` \| `event` \| `knowledge`. |
| `concept` | Stable identifying / business-facing info (title + identifiers). |
| `data` | Content-type-specific payload. |
| `_system` | Machine state, timestamps, optional lifecycle & provenance. |

**Also allowed (narrowly):**

- Snapshot-like types may carry non-empty `analytics`, `enrichment`, `insights`.
- Storage-only `_id` may exist; format law ignores it as business identity.
- Format validation still recognizes lightweight root `associated*` refs (compatibility). Production V2 writers reject *new* root `associated*` writes — authoritative links live in central `relationships` collections.

**Rules you will feel every day:**

- Unknown root properties are **rejected**.
- Empty optional buckets are **omitted** — never emit meaningless `{}`.
- Only `_system` and `_id` underscore roots are allowed on the record.

---

## 3. Subject identity and `recordId`

This is one of the most important chapters.

### What `recordId` is

- The stable identity of the **conceptual subject**.
- Unique across the organization (for example `sandboxabc123`).
- Shared by every content sibling about that subject.

### What `recordId` is not

- Not a Mongo document `_id`.
- Not a revision id.
- Not a “snapshot id”.
- Not interchangeable with external provider ids (those live under `concept.identifiers`).

### Record directory

The operational **record directory** reserves the identity:

- First content write reserves `(recordId → objectType + dataCategory)`.
- Same ID with a conflicting object type or category fails.
- Removing content does **not** free the identity for reuse.
- Directory stores availability (`contentTypes[]`) — never payloads or relationships.

### Merge behavior (intent)

One survivor ID; references move to it. IDs must not be reused after removal. (Merge/alias execution may be deferred; the identity rule still holds.)

### Mongo `_id`

Internal storage addressing may use `recordId` for singletons or a deterministic storage key for discriminated instances. That key is **not** the business subject id. Stored documents keep root `recordId` = subject so siblings stay queryable by subject.

---

## 4. Object type, content type, and data category

Explain the three separately — they answer different questions.

| Field | Meaning | Example |
|---|---|---|
| `objectType` | Concrete subject type | `work-items` |
| `contentType` | Content about that subject | `snapshots` |
| `dataCategory` | Database category | `entity` |

### Common data categories

| Category | Typical subjects |
|---|---|
| `entity` | employees, work-items, contractors |
| `event` | activity-events |
| `knowledge` | procedures, documents |

Operational runs, ledgers, artifacts, and quarantines belong to **operational** storage. They are not ordinary subject content and are not written as `memorix-record/2` subject envelopes.

### Common content types

`raw` · `snapshots` · `analysis` · `decisions` · `discovery` · `workflow` · `context`

Metadata defines which object/content types exist for an agent pack. This list is **not** permanently closed — profiles come from effective metadata (with built-in defaults for well-known types).

Physical collection name: `<objectType>-<contentType>` 
Example: `work-items-snapshots` in database `sandboxabc123_entity`.

---

## 5. The `concept` bucket

`concept` holds stable identifying / business-facing information — **not** the whole content payload.

### What belongs here

- Human-readable `title`
- `identifiers.primary` — `{ kind, value, issuer?, normalizedValue? }`
- Optional `identifiers.alternates` (omit when empty)

### Why a single legacy `_extIdentifier` was insufficient

Present/V1 used one nested machine key. Real subjects have primary + alternate issuers, kinds, and values. V2 models that explicitly.

### `recordId` vs external identifiers

| | `recordId` | External identifiers |
|---|---|---|
| Role | Memorix subject join key | Provider / business ids |
| Stability | Org identity | May have several issuers |
| Location | Root | `concept.identifiers` |

### Example

```json
{
 "title": "Prepare quarterly review",
 "identifiers": {
 "primary": {
 "kind": "workItemId",
 "value": "WI-100",
 "issuer": "opx-source"
 }
 }
}
```

*(Omit `alternates` when empty — do not emit `[]`.)*

---

## 6. The `.data` bucket

### Rule

The content-type-specific payload goes here. Snapshots and workflow may have completely different `.data` shapes.

### Raw content

- Preserves the **provider payload exactly** under `.data`.
- Provider fields must not be renamed, enriched, or decorated inside raw `.data`.
- System-calculated hashes and provenance do **not** belong in raw `.data`.
- A provider-owned field named `contentHash` remains unchanged (it is provider data).

### Comparison — raw vs snapshot (same subject)

**Raw** (`work-items-raw`) — exact provider shape:

```json
"data": {
 "id": "WI-100",
 "title": "Prepare quarterly operations review",
 "status": "in-progress",
 "priority": "normal",
 "assigneeId": "E-10",
 "playbookIds": ["PB-1"],
 "dependsOnIds": ["WI-90"],
 "updatedAt": "2026-01-15T12:00:00.000Z"
}
```

**Snapshot** (`work-items-snapshots`) — product-normalized readable view:

```json
"data": {
 "status": "in-progress",
 "priority": "normal"
}
```

Same `recordId` (`wi-100`). Different content types. Different `.data` contracts.

Optional snapshot buckets (`analytics`, `enrichment`, `insights`) may appear only on snapshot-like types, and only when non-empty.

---

## 7. `_system`, timestamps, and provenance

### Fields

| Field | Role |
|---|---|
| `state` | `active` \| `archived` \| `superseded` |
| `createdAt` | When this content instance was created (ingestion / write time) |
| `modifiedAt` | When this content instance last changed |
| `observedAt` | Optional provider observation time |
| `lifecycle` | Optional array of `{ process, processedAt }` — omit when empty |
| `provenance` | Optional machine provenance — omit when empty |

### Distinctions that matter

| Pair | Difference |
|---|---|
| Revision vs lifecycle | Revision bumps on every successful mutation. Lifecycle appends only for meaningful process/state events. A revision may change with **no** lifecycle entry. |
| `modifiedAt` vs `observedAt` | Write/ingestion time vs when the provider observed the fact. |
| Provenance vs business data | Provenance is machine evidence (`_system`). Business facts stay in `.data` / `concept`. |
| Pull/run/attempt history | Belongs in **operational ledgers**, not on subject records. |

**Forbidden on subject records:** `_graphRuns`, `_jobTypeRuns`, and similar run histories.

**Relationship links never store provenance** — evidence lives on runs / KnowX-style facets / operational artifacts as designed, not on the four-field link.

---

## 8. Revision and safe writes

### Rules

- Every **content instance** has its own revision.
- Creation begins at revision **1**.
- Successful modification increments it **once**.
- Sibling content types do **not** share one revision.
- Discriminated instances also have **independent** revisions.
- Blind overwrites are forbidden.
- Stale writes fail **without** mutation.

### Preconditions

| Operation | Precondition |
|---|---|
| `add` | `{ kind: "absent" }` |
| `patch` / `replace` / `remove` | `{ kind: "revision", revision: N }` exact |
| `upsert` | absent **or** exact revision |

### Two writers / stale revision

1. Writer A reads `wi-100` snapshots at revision `3`.
2. Writer B patches successfully → revision becomes `4`.
3. Writer A patches with `expectedRevision: 3` → **rejected**; record unchanged at `4`.

**Why:** optimistic concurrency without silent last-write-wins.

Helpers in the format package (`checkExpectedRevision`, `nextRevision`, `applySuccessfulMutation`) document the pure mutation rules; the data-plane writer enforces them on storage.

---

## 9. Composition: same subject, different content

### Core rule

> **Same `recordId` means composition, not a relationship.**

### Ops journey example

All of these are sibling content about `wi-100`:

| Content | Instance |
|---|---|
| Snapshot | `wi-100` + `snapshots` |
| Workflow | `wi-100` + `workflow` |
| Analysis | `wi-100` + `analysis` + `capacity` |
| Analysis | `wi-100` + `analysis` + `delivery-risk` |
| Decision | `wi-100` + `decisions` + `priority` |

### Read behavior

- Default reads (`getContent`) return **one** requested content instance.
- Composition must be **explicitly** requested (`composeSubject`).
- Composed results contain **arrays by content type** (even for singletons).
- Siblings are **never** flattened into the snapshot.
- Workflow and context are ordinary sibling content.
- Composition **never** creates relationship definitions or links.

### Composition response shape (virtual)

```json
{
 "recordId": "wi-100",
 "objectType": "work-items",
 "dataCategory": "entity",
 "contents": {
 "snapshots": [ /* V2 */ ],
 "analysis": [ /* zero or more */ ],
 "decisions": [ /* zero or more */ ],
 "workflow": [ /* V2 */ ]
 },
 "warnings": []
}
```

---

## 10. Discriminated content instances

### Why some content types have more than one instance

Analysis, decisions, and discovery can exist many times per subject (capacity vs delivery-risk; priority vs schedule; …).

### Built-in discriminator paths (defaults)

| Content type | Path | Default |
|---|---|---|
| `analysis` | `data.analysisType` | `"default"` |
| `decisions` | `data.decisionType` | `"default"` |
| `discovery` | `data.discoveryType` | `"default"` |

Metadata defines path / requiredness / default / allowed values. Defaults are applied and **persisted** before addressing so the record stays self-describing.

### Addressing

Same `recordId` + `contentType` + discriminator value → one instance.

- Discriminator values are **immutable** for an existing instance.
- Changing the discriminator requires **remove + add**.
- Each instance has its own revision.
- Mongo’s deterministic storage key is internal; `recordId` remains the subject.

### Two analyses on one work item

```json
{
 "recordId": "wi-100",
 "contentType": "analysis",
 "data": { "analysisType": "delivery-risk", "risk": "low" }
}
```

```json
{
 "recordId": "wi-100",
 "contentType": "analysis",
 "data": { "analysisType": "capacity", "load": "nominal" }
}
```

Validation: missing required discriminator → `V2-DISCRIMINATOR`. Missing with default → warning `V2-DISCRIMINATOR-DEFAULT` (writers apply default).

---

## 11. Raw content and Memory

### Landing

Every connector item lands in `<objectType>-raw`. Original payload is stored under `.data`.

### Memory modes

| Mode | Retention | Landing |
|---|---|---|
| `knowledge` | Persistent, reusable, content-hash dedup | `raw` |
| `context` | Temporary / work-scoped (TTL or discard on work completion) | `raw` |

**Memory mode does not determine `dataCategory`.** Category comes from source route metadata.

### Important behaviors

- Identical knowledge content → **no** revision increment (dedup recorded on operational ledger).
- Changed content → update same raw instance; revision +1.
- Context expiry removes content safely via writer `remove`.
- Raw is **not** automatically promoted.
- Downstream work explicitly chooses: promote · enrich · relate · retain · discard.

Memory’s calculated hash lives under `_system.provenance.memory.contentHash` — never by mutating provider `.data`.

---

## 12. Relationships are not record content

### Core rule

> **Different `recordId` values are connected using relationship links.**

### Four-field stored link

```json
{
 "relationshipId": "…",
 "relationshipDefinitionId": "people-assigned-to-work-items",
 "fromRecordId": "employee-10",
 "toRecordId": "wi-100"
}
```

These are the **only** persisted link fields.

| Concept | Role |
|---|---|
| Relationship **definition** | Metadata (meaning, directionality, path) |
| Relationship **link** | Data (four fields) |

### Rules

- Links do not contain copied names, titles, or target records.
- Links live in centralized per-category `relationships` collections (`sandboxabc123_entity.relationships`, etc.).
- Forward and inverse traversal query the **same** physical link.
- Expansion loads **current** target content when requested.
- Missing targets appear as `unresolved` (calculated) — the link is not deleted.
- Updating the target changes expansion without changing the link.
- Relationship history / provenance belongs in operational runs.

### Compatibility nuance

| Shape | Status |
|---|---|
| Lightweight root `associated*` | Format-valid for validation/migration; **not** authoritative storage |
| Production V2 writers | Reject new root `associated*` writes |
| Sibling `contentType: "relationships"` | Format-valid profile only; **not** authoritative storage — writers reject it |
| Nested `.data.associated*` | Valid when it is untouched **provider raw** data |

Authoritative storage is the central per-category `relationships` collection (not root `associated*`, not a `contentType: "relationships"` sibling).

---

## 13. Abstracts are metadata, not records

### People example (ops)

People = union of `employees` ∪ `contractors`.

- There is **no** `people` collection.
- There is **no** abstract `recordId`.
- Concrete records retain their object type and record ID.
- Abstract **reads** project concrete records through bindings.
- Abstract **writes** reverse-map to one concrete content instance.
- Multi-target or non-reversible abstract writes fail.

**Why:** readers must not assume every named concept becomes a collection.

---

## 14. Scope is outside the record

```json
{
 "orgId": "sandboxabc123",
 "agentIds": ["opx"]
}
```

| Field | Selects |
|---|---|
| `orgId` | Entire data universe (all category + operational DBs) |
| `agentIds[]` | Effective metadata only |

Scope is supplied with operations; it is **not** duplicated into every record or link.

Agents never hide organization records. A caller using several agents still sees the entire organization’s data. Scope is not record-level authorization.

---

## 15. Physical routing

Explain simply — without treating Mongo as business identity.

```text
Database: <orgId>_<dataCategory>
Collection: <objectType>-<contentType>
```

### Examples (acceptance org `sandboxabc123`)

| Address | Meaning |
|---|---|
| `sandboxabc123_entity.work-items-snapshots` | Work-item snapshot content |
| `sandboxabc123_entity.work-items-analysis` | Work-item analyses |
| `sandboxabc123_knowledge.playbooks-raw` | Procedure raw landings |
| `sandboxabc123_event.activity-events-snapshots` | Activity event snapshots |
| `sandboxabc123_entity.relationships` | Reserved central relationship links |
| `sandboxabc123_operational.record-directory` | Identity reservation |

Also: operational databases hold run ledgers, Memory pull history, quarantines, captured job context.

**Why physical shape ≠ business identity:** you address subjects by `recordId` + content addressing; routers derive DB/collection from metadata and scope.

---

## 16. Reading records

| Read | Behavior |
|---|---|
| Exact content | One V2 instance (`getContent`) |
| Discriminator-specific | Requires value or applicable default |
| List / filter / sort / cursor | Safe query grammar; opaque cursors (`mrxq1.…`) |
| Explicit composition | `composeSubject` — arrays by content type |
| Abstract union | e.g. People — concrete ids retained |
| Optional relationship refs | Virtual wrapper; stored V2 unchanged |
| Optional target expansion | Loads current targets |
| Independent relationship pagination | Separate from content pagination |
| Depth | Default **1**; deeper rejected |
| Related-property queries | Bounded two-phase plan required |
| Current vs historical | Current content vs captured historical **job context** (operational artifact) |

Default `getContent` / compose / abstract / list return **no** relationships section unless `options.relationships.include === true`.

---

## 17. What is stored versus calculated

| Item | Stored? |
|---|---|
| V2 content record | **Yes** |
| Concrete relationship link (4 fields) | **Yes** |
| Copied related payload | **No** |
| Composition result | **No** (virtual) |
| Expanded relationship target | **No** (virtual) |
| Abstract record | **No** (projection) |
| Effective inherited metadata | Calculated from installed metadata |
| Pipeline run ledger | Operational storage |
| Captured job context | Operational artifact |
| Intelligence proposal | Operational artifact |
| Memory pull history | Operational storage |

---

## 18. Validation and common errors

Plain-language categories. Each shows bad input → code → corrected direction.

### Missing / wrong format

- **Bad:** `"format": "memorix-record/1"` or omitted 
- **Code:** `V2-FORMAT` 
- **Fix:** `"format": "memorix-record/2"`

### Unknown root

- **Bad:** `"notes": "…"` at root 
- **Code:** `V2-ROOT` 
- **Fix:** Put business notes in `.data` (or a defined sibling content type)

### Missing required envelope field

- **Bad:** no `recordId` / `concept.title` / `_system.state` 
- **Codes:** `V2-RECORD-ID`, `V2-CONCEPT-TITLE`, `V2-STATE`, … 
- **Fix:** Complete the envelope

### Conflicting record identity

- **Bad:** Reserve `wi-100` as `employees` after it is `work-items` 
- **Codes:** `DIRECTORY_CONFLICT_OBJECT_TYPE` / `DIRECTORY_CONFLICT_DATA_CATEGORY` 
- **Fix:** New subject → new `recordId`

### Missing discriminator

- **Bad:** analysis without `data.analysisType` when required and no default 
- **Code:** `V2-DISCRIMINATOR` (or writer `WRITE_DISCRIMINATOR_*`) 
- **Fix:** Supply discriminator or rely on persisted metadata default

### Immutable discriminator changed

- **Bad:** Patch `analysisType` from `capacity` to `delivery-risk` 
- **Code:** `WRITE_DISCRIMINATOR_IMMUTABLE` 
- **Fix:** `remove` old instance + `add` new

### Copied root association

- **Bad:** `associatedPeople: [{ recordId, title, data: {…} }]` 
- **Code:** `V2-ASSOC-COPIED` 
- **Fix:** Four-field central link (or lightweight ref only for format/migration tools)

### Relationship sibling write (production)

- **Bad:** Writer invents `contentType: "relationships"` as authoritative storage 
- **Fix:** Use central `relationships` collection

### Stale revision

- **Bad:** Patch with `expectedRevision: 3` when current is `4` 
- **Code:** `WRITE_STALE_REVISION` (also `WRITE_NOT_ABSENT` / `WRITE_NOT_FOUND` for wrong precondition kind) 
- **Fix:** Re-read; retry with current revision

### Production writer rejects (relationship storage)

- **Bad:** New root `associated*` or `contentType: "relationships"` sibling as authoritative storage 
- **Codes:** `WRITE_G4_ASSOCIATED_ROOT`, `WRITE_G4_RELATIONSHIP_SIBLING`, `WRITE_G4_COPIED_PAYLOAD` 
- **Fix:** Central category `relationships` collection

### Invalid lifecycle / unsafe query / abstract write not reversible / missing content

| Situation | Typical codes |
|---|---|
| Unsafe Mongo-shaped query | `READ_QUERY_INVALID`, `READ_QUERY_INJECTION`, `READ_QUERY_FIELD_FORBIDDEN` |
| Abstract write multi-target | `ABSTRACT_WRITE_MULTI_TARGET` |
| Non-reversible property | `ABSTRACT_WRITE_NON_REVERSIBLE` |
| Reserved-empty subject | `READ_UNAVAILABLE` |
| Missing content instance | `READ_NOT_FOUND` / writer `WRITE_NOT_FOUND` |
| Relationship depth / unbounded related scan | `READ_RELATIONSHIP_DEPTH`, `READ_RELATIONSHIP_UNBOUNDED` |

---

## 19. Migration from the present / V1 format

### API

`migratePresentToV2` → `{ ok, v2, extractedRelationships, warnings }`

| Output | Meaning |
|---|---|
| `v2` | Clean V2 envelope — **no** copied associated payloads |
| `extractedRelationships` | Out-of-band candidates — **not** auto-persisted |
| `warnings` | Timestamp defaults, dropped roots, quarantine notes, … |

### Behavior highlights

- Copied related payload is removed (`droppedPayloadKeys`).
- Resolvable `recordId` links preserved out-of-band (`mapped` / pending metadata).
- Unresolvable associations quarantined or dropped with status.
- `_extIdentifier` → primary identifier (`kind` + `value`).
- Existing timestamps mapped deliberately; missing ones default with warnings.
- Subject `_graphRuns` / similar dropped (ops ledger owns history).
- Migration does **not** invent a second relationship store — links belong in the central category `relationships` collection.
- Present format remains **migration input**, not target truth.

Validate the result with `validateMemorixRecordV2(result.v2)`.

---

## 20. Complete example journey (ops / `sandbox*`)

Follow one story — not unrelated fragments.

1. **Pull employee raw** — connector lands `employees-raw` for Alex (`employee-10`); `.data` equals provider payload.
2. **Store employee snapshot** — promote to `employees-snapshots` (role, email).
3. **Store work-item snapshot / workflow / analyses** — `wi-100` siblings: snapshots, workflow, `analysis:capacity`, `analysis:delivery-risk`, `decisions:priority`.
4. **Compose the work item** — `composeSubject` returns arrays by content type; no flattening.
5. **View employee/contractor through People** — abstract union; concrete `objectType` retained.
6. **Materialize employee→work-item relationship** — four-field link in `sandboxabc123_entity.relationships`.
7. **Expand current employee content** — relationship include + expand loads current snapshot.
8. **Update employee** — patch increments employee snapshot revision; expansion shows new data; **link unchanged**.
9. **Stale write rejection** — second writer with old revision fails; no mutation.
10. **Exact run context** — operational artifact retains the older revision for the job that ran then (historical context ≠ current subject content).

---

## 21. Quick decision tree

```text
Is this about the same subject?
├─ Yes → same recordId, separate content / composition
└─ No → relationship link

Can there be multiple instances of this content type?
├─ Yes → metadata discriminator
└─ No → singleton content

Did an external connector provide it?
└─ Land it in raw .data first

Is it execution history or evidence of a run?
└─ Operational store, not the subject record

Is it an abstract concept (e.g. People)?
└─ Metadata projection, not another record/collection
```

---

## 22. Glossary and cheat sheets

| Term | Definition |
|---|---|
| **Subject** | The stable thing being described |
| **Record** | One V2 content envelope about a subject |
| **Content instance** | One addressable content document (singleton or discriminated) |
| **recordId** | Org-wide subject identity |
| **Object type** | Concrete subject type (`work-items`) |
| **Content type** | Kind of content (`snapshots`) |
| **Data category** | `entity` / `event` / `knowledge` (routing universe) |
| **Concept** | Title + identifiers (business-facing identity) |
| **Discriminator** | Field that distinguishes multi-instance content |
| **Composition** | Same `recordId`, multiple content types/instances |
| **Relationship definition** | Metadata meaning of a link |
| **Relationship link** | Stored four-field edge |
| **Abstract type** | Named union/projection over concrete types |
| **Binding** | Maps abstract properties ↔ concrete paths |
| **Revision** | Per-instance optimistic concurrency counter |
| **Lifecycle** | Explicit process/state event log |
| **Provenance** | Machine origin evidence on `_system` |
| **Operational ledger** | Run/pull/attempt history storage |
| **DataRef** | Reference to content without copying payload |
| **Raw** | Exact provider landing content |
| **Snapshot** | Readable product view of a subject |
| **Expansion** | Loading current targets for links at read time |

---

## Appendix A — Example inventory (validated goldens)

Ship / validate these shapes in CI (package examples under `memorix-format/examples/v2/` plus journey fixtures):

| Example | Typical path / note |
|---|---|
| Entity snapshot | `work-items-snapshots.json`, `employees-snapshots.json` |
| Event snapshot | `activity-events-snapshots.json` |
| Knowledge snapshot | `playbooks-knowledge.json` (knowledge category) |
| Exact raw provider payload | `work-items-raw.json` |
| Workflow sibling | `work-items-workflow.json` |
| Context sibling | `work-items-context.json` |
| Analysis discriminator | `work-items-analysis.json` (+ second type in journey) |
| Decision discriminator | `work-items-decisions.json` |
| Discovery discriminator | `employees-discovery.json` |
| Lifecycle transition | `work-items-snapshots-lifecycle.json` |
| Multiple external identifiers | journey fixture (primary + alternates) |
| Composition response | virtual — reader contract shape |
| Four-field relationship link | relationship-store fixtures |
| Virtual relationship expansion | reader relationship options |
| Unresolved target | calculated `targetStatus: "unresolved"` |
| Abstract People projection | abstract read contract |
| Migration I/O / extracted relationships | `migratePresentToV2` goldens |
| Invalid copied association | rejected by `V2-ASSOC-COPIED` |
| Invalid stale revision | writer precondition failure |
| Invalid missing discriminator | `V2-DISCRIMINATOR` |
| Lightweight refs (compat) | `work-items-snapshots-lightweight-refs.json` |
| Relationships sibling (non-authoritative format example only) | `work-items-relationships-candidate.json` — not a write target |

---

## Appendix B — Source map (where truth lives)

| Topic | Authoritative sources |
|---|---|
| Envelope / validation | `memorix-format/src/v2/*`, `docs/memorix-record-v2.md` |
| Profiles / discriminators | `memorix-format/src/v2/profiles.ts` |
| Revision helpers | `memorix-format/src/v2/revision.ts` |
| Migration | `memorix-format/src/v2/migrate-present.ts`, `docs/migrate-present-to-v2.md` |
| Writes | `CONTENT-WRITE-CONTRACT.md` |
| Reads / composition / expansion | `CONTENT-READ-CONTRACT.md` |
| Directory | `RECORD-DIRECTORY-CONTRACT.md` |
| Routing | `DATA-ROUTING-CONTRACT.md` |
| Scope | `MEMORIX-SCOPE-CONTRACT.md` |
| Abstracts | `ABSTRACT-WRITE-CONTRACT.md`, read contract |
| Relationships | `RELATIONSHIP-STORE-CONTRACT.md`, `RELATIONSHIP-STORAGE-DECISION.md` |
| Raw / Memory | `SOURCE-TO-RAW-CONTRACT.md`, `MEMORY-PULL-CONTRACT.md` |

When docs conflict with runtime behavior, prefer **implemented contracts and package tests** and list the contradiction rather than silently picking a side.

### Known dual truths (do not silently merge)

| Tension | Canonical wording |
|---|---|
| Present `meta/envelope.json` / `_extIdentifier` vs V2 `concept.identifiers` | Present meta is migration/legacy only; V2 law is `memorix-record/2` |
| Lightweight `associated*` format-valid vs production writer reject | Format validation may accept legacy shapes for migration tools; **authoritative storage is the central `relationships` collection**; production writers reject new root `associated*` |
| Sibling `contentType: "relationships"` golden | Format-valid profile example only — not production storage |
| `contentType: "knowledge"` (buckets) vs `dataCategory: "knowledge"` | Different knobs; ops procedures typically use `dataCategory: "knowledge"` + `contentType: "snapshots"` |
| Acceptance org naming | Product acceptance uses fresh `sandbox*` orgs with `agentIds: ["opx"]`. Never use live or legacy customer org names as the acceptance organization. |

---

## Writing rules this ebook follows

- Mental model before schemas.
- Ops journey throughout (`sandbox*` + `agentIds: ["opx"]` for acceptance); no cyber scenario.
- Stored / virtual / operational labeled clearly.
- Mongo details never promoted to business concepts.
- Legacy package names only in migration context.
- “Why” beside important rules.
- One running scenario.

*End of Memorix Format for Dummies.*
