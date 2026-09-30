“Memorix Format for Dummies” should explain the format as a simple mental model first, then progressively introduce composition, discriminators, relationships, storage, and migration.

## **The central explanation**

A Memorix record is:

> One kind of content about one stable subject.

* `recordId` answers: “Which subject is this about?” 
* `objectType` answers: “What concrete kind of subject is it?” 
* `contentType` answers: “What kind of content about the subject is this?” 
* `dataCategory` answers: “Which data universe stores it?” 
* `revision` answers: “Which current version of this content instance is this?” 
* `.data` contains that content’s actual payload.

Everything else should build from that model.

## **Recommended guide structure**

### **1\. Memorix in five minutes**

Cover:

* What the format solves. 
* The difference between a subject and content about a subject. 
* Why every record is self-describing. 
* Why copied associated payloads caused problems. 
* The new path:

External payload 
→ raw content 
→ snapshot/derived content 
→ composition or relationships 
→ retrieval/expansion

Include one tiny complete record.

### **2\. Anatomy of `memorix-record/2`**

Explain every root:

{ 
 "format": "memorix-record/2", 
 "recordId": "WI-100", 
 "revision": 1, 
 "objectType": "work-items", 
 "contentType": "snapshots", 
 "dataCategory": "entity", 
 "concept": {}, 
 "data": {}, 
 "\_system": {} 
}

Explain:

* `format` 
* `recordId` 
* `revision` 
* `objectType` 
* `contentType` 
* `dataCategory` 
* `concept` 
* `data` 
* `_system`

Also explain:

* Unknown root properties are rejected. 
* Empty optional buckets are omitted. 
* Records should not contain meaningless `{}` placeholders.

### **3\. Subject identity and `recordId`**

This is one of the most important chapters.

Cover:

* `recordId` is the stable identity of the conceptual subject. 
* It is unique across the organization. 
* It is not a Mongo document ID, revision ID or snapshot ID. 
* The same subject keeps the same `recordId` across its content types. 
* The record directory reserves the identity. 
* A `recordId` cannot later represent a conflicting object type/category. 
* Removed content does not make the identity reusable. 
* Merge behavior: one survivor ID; references move to it. 
* Mongo `_id` is an internal storage concern and may differ.

### **4\. Object type, content type and data category**

Explain the three separately.

| Field | Meaning | Example |
| ----- | ----- | ----- |
| `objectType` | Concrete subject type | `work-items` |
| `contentType` | Content about that subject | `snapshots` |
| `dataCategory` | Database category | `entity` |

Common data categories:

* `entity` 
* `event` 
* `knowledge`

Operational runs, ledgers, artifacts and quarantines belong to operational storage; they are not ordinary subject content.

Common content types:

* `raw` 
* `snapshots` 
* `analysis` 
* `decisions` 
* `discovery` 
* `workflow` 
* `context`

Clarify that metadata defines the available object/content types; this list is not permanently closed.

### **5\. The `concept` bucket**

Explain that `concept` contains stable identifying/business-facing information, not the whole content payload.

Cover:

* Human-readable title. 
* Primary identifier. 
* Alternate identifiers. 
* Identifier `kind`, `value` and optional `issuer`. 
* Why a single legacy `_extIdentifier` was insufficient. 
* Difference between `recordId` and external identifiers.

Example:

{ 
 "title": "Prepare quarterly review", 
 "identifiers": { 
 "primary": { 
 "kind": "workItemId", 
 "value": "WI-100", 
 "issuer": "opx-source" 
 }, 
 "alternates": \[\] 
 } 
}

### **6\. The `.data` bucket**

Cover:

* The content-type-specific payload goes here. 
* Snapshots and workflow may have completely different `.data` shapes. 
* Raw content preserves the provider payload exactly. 
* Provider fields must not be renamed, enriched or decorated inside raw `.data`. 
* System-calculated hashes and provenance do not belong in raw `.data`. 
* A provider-owned field named `contentHash` remains unchanged.

Include raw and snapshot comparisons.

### **7\. `_system`, timestamps and provenance**

Explain:

* `state` 
* `createdAt` 
* `modifiedAt` 
* `observedAt` 
* lifecycle events 
* provenance

Make these distinctions explicit:

* Revision is not lifecycle. 
* `modifiedAt` is not `observedAt`. 
* Provider observation time differs from ingestion time. 
* Provenance is not business data. 
* Pull/run/attempt history belongs in operational ledgers. 
* `_graphRuns` and `_jobTypeRuns` do not belong on subject records. 
* Relationship links never store provenance.

### **8\. Revision and safe writes**

Cover:

* Every content instance has its own revision. 
* Creation begins at revision 1\. 
* Successful modification increments it once. 
* Sibling content types do not share one revision. 
* Discriminated instances also have independent revisions. 
* Writes require: 
 * `absent` for creation; or 
 * exact expected revision for changes. 
* Blind overwrites are forbidden. 
* Stale writes fail without mutation.

Explain all operations:

* add 
* upsert 
* patch 
* replace 
* remove

Include a two-writers/stale-revision example.

### **9\. Composition: same subject, different content**

Core rule:

> Same `recordId` means composition, not a relationship.

Example:

WI-100 snapshot 
WI-100 workflow 
WI-100 analysis:capacity 
WI-100 analysis:delivery-risk 
WI-100 decision:priority

Explain:

* All are sibling content about `WI-100`. 
* Default reads return one requested content instance. 
* Composition must be explicitly requested. 
* Composed results contain arrays by content type. 
* Siblings are never flattened into the snapshot. 
* Workflow and context are ordinary sibling content. 
* Composition never creates relationship definitions or links.

### **10\. Discriminated content instances**

Explain why some content types can have more than one instance.

Examples:

* `analysisType` 
* `decisionType` 
* `discoveryType`

Cover:

* Metadata defines the discriminator path. 
* It may be required or have a default. 
* The default is applied and persisted before addressing. 
* Same recordId \+ contentType \+ discriminator value identifies an instance. 
* Discriminator values are immutable for an existing instance. 
* Changing it requires remove plus add. 
* Each instance has its own revision. 
* Mongo’s deterministic storage key is internal; `recordId` remains the subject.

Include two analyses on one work item.

### **11\. Raw content and Memory**

Explain:

* Every connector item lands in `<objectType>-raw`. 
* Original payload is stored under `.data`. 
* Memory has two modes: 
 * context: temporary/work-scoped; 
 * knowledge: persistent/deduplicated. 
* Memory mode does not determine `dataCategory`. 
* Identical knowledge content does not increment revision. 
* Changed content updates the same raw instance. 
* Context expiry removes content safely. 
* Raw content is not automatically promoted. 
* Downstream work explicitly chooses to: 
 * promote; 
 * enrich; 
 * relate; 
 * retain; 
 * discard.

### **12\. Relationships are not record content**

Core rule:

> Different `recordId` values are connected using relationship links.

Show the four-field link:

{ 
 "relationshipId": "...", 
 "relationshipDefinitionId": "people-assigned-to-work-items", 
 "fromRecordId": "E-10", 
 "toRecordId": "WI-100" 
}

Explain:

* The relationship definition is metadata. 
* The link is data. 
* The link remembers both the relationship meaning and the endpoints. 
* Links do not contain copied names, titles or target records. 
* Links live in centralized category `relationships` collections. 
* Forward and inverse traversal query the same physical link. 
* Expansion loads current target content when requested. 
* Missing targets can appear unresolved. 
* Updating the target changes expansion without changing the link. 
* Relationship history/provenance belongs in operational runs.

Important compatibility nuance:

* Lightweight root `associated*` references may still be recognized by format/migration tooling. 
* They are not authoritative storage. 
* Production V2 writers reject new root `associated*` writes. 
* Nested `.data.associated*` remains valid when it is untouched provider raw data.

### **13\. Abstracts are metadata, not records**

Explain:

* `People` can represent the union of `employees` and `contractors`. 
* There is no `people` collection. 
* There is no abstract `recordId`. 
* Concrete records retain their object type and record ID. 
* Abstract reads project concrete records through bindings. 
* Abstract writes reverse-map to one concrete content instance. 
* Multi-target or non-reversible abstract writes fail.

This prevents readers from assuming that every named concept becomes a collection.

### **14\. Scope is outside the record**

Explain:

{ 
 "orgId": "fieldstone", 
 "agentIds": \["opx"\] 
}

* `orgId` selects the entire data universe. 
* `agentIds[]` selects effective metadata. 
* Scope is supplied with operations; it is not duplicated into every record. 
* Agents never hide organization records. 
* A caller using several agents still sees the entire organization’s data.

### **15\. Physical routing**

Explain simply:

Database: \<orgId\>\_\<dataCategory\> 
Collection: \<objectType\>-\<contentType\>

Examples:

fieldstone\_entity.work-items-snapshots 
fieldstone\_entity.work-items-analysis 
fieldstone\_knowledge.procedures-raw 
fieldstone\_event.activity-events-snapshots

Also cover:

* reserved `relationships` collection; 
* operational record directory; 
* internal storage keys; 
* why physical Mongo shape is not business identity.

### **16\. Reading records**

Cover:

* Exact content read. 
* Discriminator-specific read. 
* List/filter/sort/cursor. 
* Explicit composition. 
* Abstract union read. 
* Optional relationship references. 
* Optional target expansion. 
* Independent relationship pagination. 
* Depth one by default. 
* Bounded related-property queries. 
* Current content versus captured historical job context.

### **17\. What is stored versus calculated**

A prominent table is essential:

| Item | Stored? |
| ----- | ----- |
| V2 content record | Yes |
| Concrete relationship link | Yes |
| Copied related payload | No |
| Composition result | No |
| Expanded relationship target | No |
| Abstract record | No |
| Effective inherited metadata | Calculated from installed metadata |
| Pipeline run ledger | Operational storage |
| Captured job context | Operational artifact |
| Intelligence proposal | Operational artifact |
| Memory pull history | Operational storage |

### **18\. Validation and common errors**

Explain common error categories in plain language:

* Missing format. 
* Wrong format version. 
* Unknown root. 
* Missing required envelope field. 
* Conflicting record identity. 
* Missing discriminator. 
* Immutable discriminator changed. 
* Copied root association. 
* Relationship sibling write. 
* Stale revision. 
* Invalid lifecycle transition. 
* Unsafe query. 
* Abstract write not reversible. 
* Missing content instance.

Each should show:

* bad input; 
* error code; 
* corrected input.

### **19\. Migration from the present/V1 format**

Cover:

* `migratePresentToV2`. 
* The result contains: 
 * `v2`; 
 * `extractedRelationships`; 
 * `warnings`. 
* Copied related payload is removed. 
* Resolvable recordId links are preserved out-of-band. 
* Unresolvable relationships are quarantined or dropped. 
* `_extIdentifier` becomes primary/alternate identifiers. 
* Existing timestamps are mapped deliberately. 
* Migration does not decide physical relationship storage again. 
* Present format remains migration input, not target truth.

### **20\. Complete example journey**

Use only the permanent non-cyber scenario:

fieldstone / ops

Follow:

1. Pull employee raw data. 
2. Store an employee snapshot. 
3. Store work-item snapshot/workflow/analyses. 
4. Compose the work item. 
5. View employee/contractor through People. 
6. Materialize employee-to-work-item relationship. 
7. Expand current employee content. 
8. Update employee and show expansion changes. 
9. Demonstrate stale write rejection. 
10. Show exact run context retaining the older revision.

### **21\. Quick decision tree**

Include:

Is this about the same subject? 
├─ Yes → same recordId, separate content/composition 
└─ No → relationship link

Can there be multiple instances of this content type? 
├─ Yes → metadata discriminator 
└─ No → singleton content

Did an external connector provide it? 
└─ Land it in raw .data first

Is it execution history or evidence? 
└─ Operational store, not the subject record

Is it an abstract concept? 
└─ Metadata projection, not another record/collection

### **22\. Glossary and cheat sheets**

Include definitions for:

* subject 
* record 
* content instance 
* recordId 
* object type 
* content type 
* data category 
* concept 
* discriminator 
* composition 
* relationship definition 
* relationship link 
* abstract type 
* binding 
* revision 
* lifecycle 
* provenance 
* operational ledger 
* DataRef 
* raw 
* snapshot 
* expansion

## **Required example files**

The guide should ship with validated JSON for:

1. Entity snapshot 
2. Event snapshot 
3. Knowledge snapshot 
4. Exact raw provider payload 
5. Workflow sibling 
6. Context sibling 
7. Two analysis discriminator instances 
8. Three decision discriminator instances 
9. Lifecycle transition 
10. Multiple external identifiers 
11. Composition response 
12. Four-field relationship link 
13. Virtual relationship expansion 
14. Unresolved target 
15. Abstract People projection 
16. Migration input/output/extracted relationships 
17. Invalid copied association 
18. Invalid stale revision 
19. Invalid missing discriminator

## **Writing rules**

The guide should:

* Explain the mental model before showing schemas. 
* Use `fieldstone` and `opx` throughout. 
* Avoid cyber examples. 
* Clearly label stored, virtual and operational shapes. 
* Never expose Mongo details as business concepts. 
* Avoid legacy package names except in the migration chapter. 
* Include “why” beside every important rule. 
* Use one running scenario rather than unrelated fragments. 
* Validate every JSON example in CI.

The format guide can be written now. Only G10 API paths/screenshots should wait until G10 is accepted; the actual `memorix-record/2` model is already frozen.

Understood. You want a complete consolidation of every fact, rule, schema, behavior, example, edge case, and migration detail related to Memorix Format—not merely a beginner-friendly chapter outline.

The resulting “Memorix Format for Dummies” should be written from a canonical format knowledge bundle containing:

1. The exact `memorix-record/2` JSON schema. 
2. Required, optional, forbidden and defaulted fields. 
3. Every content profile and discriminator rule. 
4. Identity, `recordId`, external identifiers and Mongo `_id`. 
5. Revision, lifecycle, timestamps and provenance. 
6. Raw payload preservation. 
7. Singleton and multi-instance content addressing. 
8. Same-subject composition. 
9. Abstract projections and reverse writes. 
10. Relationship-definition versus four-field-link separation. 
11. Physical database/collection routing. 
12. Record-directory behavior. 
13. Every read and write operation. 
14. Preconditions, concurrency and failure behavior. 
15. Query/filter/sort/cursor rules. 
16. Memory context/knowledge interactions. 
17. Operational data that is deliberately not subject content. 
18. V1/present-to-V2 migration behavior. 
19. All validation/error codes. 
20. Every valid and invalid golden JSON example. 
21. Compatibility exceptions and deletion targets. 
22. Stored versus virtual/calculated response shapes. 
23. Every settled architectural decision that constrains the format.

The important distinction is:

* `memorix-record/2` defines the stored content envelope. 
* The format knowledge bundle must also explain the contracts that determine how that envelope is identified, addressed, written, read, composed, related, migrated and validated.

To collect this accurately from the current repository, send this request after the active G10 work finishes:

Create a read-only canonical Memorix Format knowledge bundle from the current accepted refactor tree.

Do not change format implementation or make architectural decisions.

Inspect all current sources of format truth, including:

Core package: 
\- memorix-format/docs/ 
\- memorix-format/src/v2/ 
\- memorix-format/examples/v2/ 
\- validator, types, profiles, lifecycle, revision and migration tests 
\- CLI validation/migration behavior

Data-plane contracts: 
\- CONTENT-WRITE-CONTRACT.md 
\- CONTENT-READ-CONTRACT.md 
\- RECORD-DIRECTORY-CONTRACT.md 
\- DATA-ROUTING-CONTRACT.md 
\- ABSTRACT-WRITE-CONTRACT.md 
\- MemorixScope contract 
\- content-storage-key implementation/tests

Relationship boundaries: 
\- RELATIONSHIP-STORE-CONTRACT.md 
\- RELATIONSHIP-STORAGE-DECISION.md 
\- relationship read/expansion contracts 
\- deterministic relationship-ID contract 
\- production writer restrictions

Memory/raw boundaries: 
\- MEMORY-PULL-CONTRACT.md 
\- SOURCE-TO-RAW-CONTRACT.md 
\- raw payload and provenance tests

Migration: 
\- present/V1-to-V2 migrator 
\- migration semantics documentation 
\- extractedRelationships behavior 
\- migration goldens and warnings

Evidence: 
\- G2 format evidence 
\- G5 writer/reader/composition/discriminator evidence 
\- G6 raw/Memory evidence 
\- G7 relationship/composition evidence

Produce:

1\. MEMORIX-FORMAT-CANONICAL-KNOWLEDGE.md 
2\. MEMORIX-FORMAT-CANONICAL-KNOWLEDGE.json 
3\. MEMORIX-FORMAT-ERROR-CATALOG.json 
4\. MEMORIX-FORMAT-EXAMPLE-MANIFEST.json 
5\. MEMORIX-FORMAT-SOURCE-MAP.md

The knowledge bundle must contain:

\- Exact field catalog: 
 field, type, requiredness, default, mutability, owner and validation rules. 
\- Root-field allowlist and forbidden roots. 
\- Every content profile. 
\- Every discriminator path/default/requiredness rule. 
\- Identity and storage-addressing algorithms. 
\- Revision and lifecycle transition rules. 
\- Timestamp/provenance ownership. 
\- Exact read/write operations and preconditions. 
\- Composition rules and response shape. 
\- Abstract read/write boundaries. 
\- Relationship stored/virtual shapes. 
\- Raw payload preservation rules. 
\- Database/collection routing. 
\- Record-directory transitions. 
\- Query/cursor rules. 
\- Migration rules and loss/quarantine behavior. 
\- Complete validation/error-code catalog. 
\- Valid and invalid example inventory. 
\- Compatibility exceptions and deletion IDs. 
\- Stored versus calculated versus operational field matrix.

Every fact must cite:

\- authoritative source path 
\- relevant implementation symbol 
\- relevant test/example where available 
\- gate/decision that froze it

Detect and list contradictions rather than silently choosing one source.

For each contradiction include:

\- sources in conflict 
\- current implementation behavior 
\- last accepted gate decision 
\- recommended canonical wording 
\- whether documentation-only correction or implementation decision is required

Do not treat old root docs as authoritative when they conflict with accepted implementation/gate decisions.

Do not include UI wording or HTTP route details except where they change format semantics.

Commit only this documentation/evidence bundle, keep the worktree clean, and stop for review.

That bundle becomes the factual source. “For Dummies” is then the plain-language presentation of it, ensuring nothing important is simplified away or accidentally documented from an obsolete format.

