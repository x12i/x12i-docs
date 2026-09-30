# Learn the memorix-record/2 envelope

> **Use case id:** `learn-record-envelope`
> **Goal:** Internalize OT/CT, composition, discriminators, and what must not live on the record.
> **Audiences:** developers
> **Tags:** format, record

## Reading path

1. **Format for Dummies** (developers) → chapters: `2-anatomy-of-memorix-record-2`, `4-object-type-content-type-and-data-category`, `9-composition-same-subject-different-content`, `10-discriminated-content-instances`, `12-relationships-are-not-record-content`

## From: Format for Dummies — 2. Anatomy of `memorix-record/2`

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

## From: Format for Dummies — 4. Object type, content type, and data category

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

## From: Format for Dummies — 9. Composition: same subject, different content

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

## From: Format for Dummies — 10. Discriminated content instances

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

## From: Format for Dummies — 12. Relationships are not record content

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

## Also see

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
