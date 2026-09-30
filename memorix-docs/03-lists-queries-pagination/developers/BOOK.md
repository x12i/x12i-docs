# Memorix Runtime Lists, Queries, Pagination & Bulk Access

**Audience:** Developers whose clients retrieve or process **more than one** Memorix resource — content pages, abstract unions, relationship traversals, metadata catalogs, Memory / pipeline / intelligence operational lists, batch reads, and exports. 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Complements:** [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) · [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md) · [Access patterns](../../04-data-access-patterns/developers/BOOK.md) 
**Status:** Present-tense product documentation for the frozen list / query / pagination boundary.

---

## How to read this guide

1. Start with the **central mental model** — every later chapter is a specialization of “more than one thing, still through one service.”
2. Work chapters in order. Filters, cursors, and guarantees assume you already know the response envelope.
3. Labels used throughout:
 - **Stored** — persisted subject content or four-field relationship links
 - **Virtual / calculated** — composition, abstract projections, relationship expansion (computed at read time)
 - **Operational** — runs, attempts, quarantine, artifacts, rebuild diagnostics (not ordinary subject content)
4. Do not invent operators. If OpenAPI, route handlers, and `@x12i/memorix-data` disagree, treat the mismatch as a review issue — never “paper over” it in a client.
5. Mongo `_id`, storage keys, and collection names are **internal**. Clients address `(objectType, contentType, recordId)` or `abstractType` + `recordId`.

---

## The central mental model

A **list** in Memorix is any client-visible operation that returns or processes **more than one** resource through **`memorix-service` HTTP**.

```text
One service (memorix-service)
 ├─ Concrete content pages → records[] + pageInfo
 ├─ Abstract union pages → projected items + pageInfo (no abstract collection)
 ├─ Relationship pages → four-field links (+ optional virtual targets)
 ├─ Metadata catalogs → effective definitions for agentIds[]
 └─ Operational pages → runs / quarantine / artifacts (separate store)
```

Three laws never change:

1. **Sole service HTTP** for remote hosts. Prefer `GET /api/openapi.json` and scoped routes. Use `@x12i/memorix-data` only inside the trusted platform process. **Never** write domain content with raw Mongo drivers.
2. **Relationships are four-field links.** Expansion loads *current* targets as a virtual section — it does not copy payloads onto the source and does not invent root `associated*` storage.
3. **Abstracts are virtual.** `People` is employees ∪ contractors via metadata bindings. There is no People collection and no abstract `recordId` namespace.

Ops running example used throughout:

| Subject | `recordId` (typical) | Role |
|---|---|---|
| Employee **Alex** | `employee-10` | Snapshot / workflow siblings; People member |
| Work item **WI-100** | `wi-100` | Snapshots, workflow, analyses; relationships to Alex / PB-2 |
| Playbook **PB-2** | playbook subject id | May revise while lists are in flight |

Scope on every call:

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

Singular `agentId` headers are rejected. Never use live or legacy customer orgs (`fieldstone`, `neo`, …) as acceptance.

---

## 1. What “list” means here

Any of the following is a list concern, even when the route name does not say “list”:

| Family | Examples |
|---|---|
| **Data** | Concrete content pages; abstract union pages; composed sibling arrays; discriminated instance sets |
| **Relationships** | Forward / inverse / by-definition / for-record; related-property results; expansion pages; verify/rebuild diagnostics |
| **Metadata** | Agents, object/content/abstract types, bindings, relationship definitions, mappings, views, sources, pipelines, schedules |
| **Memory** | Sources; pull runs; checkpoints; quarantine pages |
| **Pipelines / operations** | Definitions; runs; steps; attempts; partial-batch results; artifacts / DataRefs |
| **Intelligence** | Profiles; proposals; comparisons; recorded adapter artifacts |

A **get** is not a list: `id` / `recordId` switches content and abstract routes from page mode to single-item mode. An **empty page** is a successful list (`records: []`, `nextCursor: null`). A **missing single resource** is a not-found error — different contract.

---

## 2. Endpoint inventory (client-visible)

Discover live shapes from OpenAPI. The inventory below is the product map clients must plan against.

### 2.1 Metadata lists

| Route (typical) | Returns | Pagination |
|---|---|---|
| `/api/metadata/...` kinds / packs / effective definitions | Agents, raw vs effective metadata, object types, content types, abstract types, bindings, relationship definitions, mappings, views, sources, services, pipelines, schedules | Usually full catalogs or filtered by kind — not content cursors |
| Validation / inheritance diagnostics | Conflicts, provenance paths | Diagnostic envelopes |

Metadata order is deterministic by kind / id. Multi-agent resolution uses `agentIds[]`. A conflict is an **error or diagnostic**, never a silent “last agent wins.”

### 2.2 Data lists

| Operation ID (OpenAPI) | Route | Unit returned |
|---|---|---|
| `dataGetContent` | `GET /api/data/content` | Without `id`: page of concrete V2 records. With `id`: one record |
| `dataGetAbstract` | `GET /api/data/abstract` | Without `id`: abstract projections. With `id`: one projection |
| Compose | `POST /api/data/compose` | One subject’s sibling content as **arrays by content type** (`explicit:true`) |

Concrete addressing always needs `objectType` + `contentType`. Abstract addressing needs `abstractType`. Writes are separate (`POST /api/data/content`, `POST /api/data/abstract/patch`) and are **not** “list writes.”

### 2.3 Relationship lists

| Route | Returns |
|---|---|
| `GET /api/relationships/definitions` | Relationship definitions + compiled plans |
| `GET /api/relationships/query` | Links for a `recordId` (forward / inverse), optional expand |
| `GET /api/relationships/related-property` | Bounded two-phase related-property matches |
| `POST .../discover|verify|rebuild|cleanup` | Operational run-style results (not domain pages) |
| `/api/relationships/links` | **405** — ad-hoc link mutation is not exposed |

### 2.4 Memory / pipeline / intelligence / workflow / data-journey

| Family | List-like surfaces |
|---|---|
| Memory | `GET /api/memory/sources`; `GET /api/memory/runs` (runs / quarantine / checkpoints); pull results with page counters |
| Pipelines | Definitions; run get; retry / resume; artifact / DataRef references |
| Intelligence | Profiles; proposal id lists; comparisons — never auto-install |
| Workflow | Workflow sibling content (still concrete content addressing) |
| Data journey | `GET /api/data-journey/object-types`; `GET /api/data-journey/journeys`; matrix/coverage POSTs; evidence by ref — **read-only**, not domain pages |

Operational list rows are **not** domain subject records. Do not treat a pull run id as a `recordId` for content APIs. Data-journey descriptors never invent available cells — views appear as expected **slots** only.

### 2.5 Per-operation fields to expect

For every list operation, clients should know:

- route + operation ID 
- resource returned 
- scope requirements (`orgId` + `agentIds[]`) 
- allowed filters / sorts (if any) 
- default sort + pagination method 
- default / max page size 
- response envelope (`records` vs `items` vs `links`) 
- whether totals exist 
- expansion / projection options 
- error codes and performance bounds 

If two endpoints differ without a deliberate reason, record it — do not invent a fake common envelope in application code.

---

## 3. Common list response / `pageInfo` contract

### 3.1 Concrete content page (HTTP)

```http
GET /api/data/content?objectType=work-items&contentType=snapshots&limit=50&cursor=<opaque>
x-memorix-org-id: sandboxabc123
x-memorix-agent-ids: opx
```

```json
{
 "scope": { "orgId": "sandboxabc123", "agentIds": ["opx"] },
 "addressing": {
 "orgId": "sandboxabc123",
 "objectType": "work-items",
 "contentType": "snapshots",
 "id": null
 },
 "records": [ /* memorix-record/2 … */ ],
 "pageInfo": { "nextCursor": "mrxq1...." },
 "unresolvedRelationships": [],
 "currentRevision": null
}
```

### 3.2 Abstract page (HTTP)

```json
{
 "scope": { "orgId": "sandboxabc123", "agentIds": ["opx"] },
 "abstractType": "People",
 "records": [
 {
 "abstractType": "People",
 "recordId": "employee-10",
 "objectType": "employees",
 "dataCategory": "entity",
 "contentType": "snapshots",
 "properties": { }
 }
 ],
 "pageInfo": { "nextCursor": null }
}
```

### 3.3 Package-level result

Inside `@x12i/memorix-data`, list results use `items` + optional `nextCursor`. HTTP maps that to `records` + `pageInfo.nextCursor` (null when exhausted). Relationship sections expose `items` + `pageInfo: { limit, nextCursor? }`.

### 3.4 Clarifications

| Situation | Contract |
|---|---|
| Empty list | HTTP 200, empty array, `nextCursor` null/omitted |
| Missing single get | Not-found class error — not an empty list |
| Totals | **May be absent** even when pagination works — do not require `totalCount` |
| Relationship pagination | Independent from source-content pagination |
| Expanded targets | Virtual; never part of stored source |
| Diagnostics | Related-property and some operational lists may include plan diagnostics |

`PageInfo` (OpenAPI): `nextCursor` (string \| null) and optionally `limit`. Do not assume `hasMore`, query-plan dumps, or correlation ids unless the accepted schema includes them.

---

## 4. Exact query grammar

Public filters are **SafeFilter** objects — not Mongo operators.

### 4.1 Supported operators

| `op` | Value shape | Meaning |
|---|---|---|
| `eq` | scalar / comparable | Equality |
| `ne` | scalar / comparable | Inequality |
| `gt` / `gte` / `lt` / `lte` | comparable | Ordered comparison |
| `in` | **array** | Membership |
| `nin` | **array** | Non-membership |
| `exists` | **boolean** | Property presence in storage sense |

Multiple filters combine with **AND**. There is no public nested OR tree, negation wrapper, regex, full-text, fuzzy, or vector operator in the safe grammar.

```json
[
 { "field": "data.status", "op": "eq", "value": "in-progress" },
 { "field": "data.priority", "op": "in", "value": ["normal", "high"] }
]
```

### 4.2 Sort

```json
[{ "field": "recordId", "direction": "asc" }]
```

`direction` is only `asc` | `desc`. Multi-field sort is supported in the package grammar. The implementation always adds an **internal** stable tie-breaker (storage key / `_id`) — clients must not send or depend on Mongo `_id` as a public sort field.

### 4.3 Type safety (no silent casting)

Prefer the safe rule:

- `"10"` is **not** automatically the number `10`
- ISO date strings are not silently reinterpreted unless the field’s schema / operator says so
- Invalid mixed-type comparisons fail clearly (`READ_QUERY_INVALID` or validation)

### 4.4 Unsupported (do not document as features)

- Raw Mongo `$where`, `$regex`, `$expr`, aggregation pipelines 
- Client-supplied `$` operators or field names 
- Unbounded collection scans presented as “search” 
- Implicit OR across unrelated object types without an abstract plan 

Invalid / injected fields → `READ_QUERY_INJECTION`. Unknown/disallowed paths → `READ_QUERY_FIELD_FORBIDDEN`. Bad shapes → `READ_QUERY_INVALID`.

### 4.5 HTTP vs package surface

OpenAPI documents optional `filter` / `sort` query strings (SafeFilter / SafeSort JSON) on content lists. The service handler wires these into `@x12i/memorix-data` `listContent` (`compileFiltersToMongo` / `compileSortToMongo`). Clients should use `explore.queryContent` (or `listContent` with `filter`) rather than inventing a second grammar.

---

## 5. Field-path rules

### 5.1 What clients may query

Allowed paths come from **effective metadata** (`getAllowedQueryPaths` for concrete OT/CT; abstract field allow-lists for unions):

| Path family | Typical use |
|---|---|
| Envelope | `recordId`, `revision`, `objectType`, `contentType`, `dataCategory` (when allowed) |
| `concept.*` | Titles / identifiers clients are allowed to filter |
| `data.*` | Payload fields (e.g. `data.status` on WI-100 snapshots) |
| Selected `_system.*` | Only when metadata explicitly allows |
| Discriminator paths | Multi-instance content — public discriminator **value**, never internal storage key |
| Abstract properties | Names from the abstract type, mapped via bindings |
| Operational fields | Run/status/time fields on operational endpoints only |

### 5.2 Syntax and safety

- Dot paths: `data.status`, `concept.title`
- Nested objects: walk with dots; arrays are not a free-form “any element” query language unless an allowed path says so
- Rejected: empty field, leading/trailing `.`, `..`, NUL, `$`, field `_id`, any `$…` injection
- Unknown paths: forbidden unless a `data.*`-style wildcard is configured in metadata
- Prototype-pollution style paths and Mongo operator smuggling are injection errors

**Clients never query internal Mongo fields** unless an accepted public field represents the same concept.

---

## 6. Missing, null, empty, and absent

Filters must not silently treat these as one condition.

| State | Meaning |
|---|---|
| Property **absent** | Path does not exist on the document |
| Property **null** | Path exists with JSON `null` |
| Empty string / object / array | Present values — still “exists” for `exists:true` |
| Content instance missing | No row for that address — not a filter match on another sibling |
| Subject reserved but empty | Directory may know the subject while some content types are missing |
| Unresolved relationship target | Link exists; target content cannot be loaded — `targetStatus: "unresolved"` |

Operator guidance:

| Operator | Absent field | Explicit `null` |
|---|---|---|
| `eq` / comparisons | Typically no match | Matches only if compared to `null` (do not rely on DB-specific null quirks) |
| `exists: true` | No match | Match |
| `exists: false` | Match | No match (property present) |
| `in` / `nin` | No match for `in` unless values include the stored value | As equality against array members |

When writing filters for Alex’s snapshot (`data.role`) or WI-100 (`data.status`), decide whether you mean “field missing,” “field null,” or “field equal to empty string” — encode that explicitly.

---

## 7. Sorting

### 7.1 Rules

- Sort only on **allowed** paths 
- `asc` / `desc` only 
- Default sort is server-defined per collection when the client omits `sort` — **do not assume insertion order** 
- Multi-field sort: supported in the package grammar; each paginated sort needs a deterministic tie-breaker 
- Tie-breaker may be encoded **inside** the opaque cursor; clients must not depend on internal storage keys 
- Null / missing ordering follows storage engine order for that path — do not invent a client-side nulls-first policy 
- String collation is UTF-8 / server default unless metadata documents otherwise 
- Numeric and ISO-timestamp fields sort as stored types — no silent string/number coercion 

### 7.2 Abstract and related sorts

- Abstract union sorts must be pushdown-safe on bound properties or be rejected (`READ_QUERY_NOT_PUSHDOWN`)
- Related-target-property sorts belong to the related-property plan — not to “sort the source list by expanded JSON”

---

## 8. Cursor contract

Cursors are opaque tokens. Product encoding uses a versioned prefix (e.g. `mrxq1.…`) wrapping a payload that includes:

- cursor version + kind (`concrete` | `abstract`) 
- **query shape hash** bound to filters + sort + addressing 
- continuation position (sort values + internal storage key) 

### 8.1 Public rules

| Rule | Why |
|---|---|
| Opaque | Clients never parse or mint cursors |
| Bound to query shape | Changing filters/sort/addressing → `READ_CURSOR_MISMATCH` |
| Bound to kind | Concrete cursor ≠ abstract cursor |
| No credentials | Cursor must not carry secrets or unrestricted payloads |
| Forward continuation | Resume with the **same** query + `nextCursor` |
| Exhausted | `nextCursor` null/omitted → done |

### 8.2 Error matrix

| Condition | Code (package) | Client action |
|---|---|---|
| Malformed / wrong prefix | `READ_CURSOR_INVALID` | Restart query from the beginning |
| Unsupported version | `READ_CURSOR_INVALID` | Restart; upgrade client expectations |
| Shape / kind mismatch | `READ_CURSOR_MISMATCH` | Restart with one consistent query |
| Cursor from another endpoint | mismatch / invalid | Do not reuse across routes |
| Referring to removed data | Continue or shorten pages | Treat as concurrent mutation (ch. 20) |

**When the query shape changes, restart.** Do not “fix” a cursor by editing it.

---

## 9. Pagination guarantees

### 9.1 What is guaranteed

- Forward cursor pagination with stable ordering **for a fixed sort + tie-breaker** under quiet data 
- Page size clamped to an accepted max (content lists: default **50**, max **200**) 
- Empty final page signal via null/omitted `nextCursor` 
- Org isolation: another org’s WI-100 never appears in your page 

### 9.2 What is **not** promised

| Question | Honest answer |
|---|---|
| Snapshot-isolated pages? | **No** — ordinary lists are not snapshot-isolated. Use `GET /api/data/publications/{id}` / `.../instances` for a committed membership set |
| Concurrent inserts? | May appear on later pages |
| Concurrent deletes? | May shorten later pages |
| Updates to sort fields? | May move an item across boundaries (rare duplicate/gap under change) |
| Reverse pagination? | Not a public contract |
| Unlimited cursor TTL? | Do not retain cursors indefinitely; restart if mismatch/expiry occurs |
| Metadata change mid-abstract-iteration? | Effective union may change with `agentIds[]` / pack updates — restart |

### 9.3 Safe client guidance

**Stable data:** paginate once; process; optionally re-list with a watermark filter (`_system.modifiedAt` / business field) if metadata allows.

**Concurrent data:** design handlers idempotent; prefer keys (`recordId` + `contentType` + discriminator) for side effects; for exports use an operational job (ch. 16) instead of a hours-long cursor walk.

---

## 10. Page-size behavior

| Input | Behavior |
|---|---|
| Omitted | Default **50** (content / relationship readers) |
| `1..200` | Honored |
| `< 1` | Clamped up to 1 in package readers |
| `> 200` | Clamped to **200** (content / related scans) |
| Unbounded / “all” | **Not supported** |

Resource-specific notes:

- Abstract HTTP list may use a fixed default page in some builds — always pass/observe `pageInfo` 
- Expanded-relationship pages use their own `limit` (default 50, max 200) 
- Related-property `relatedScanLimit` is a **hard bound**; exceeding it rejects (`READ_RELATIONSHIP_UNBOUNDED`) 
- Operational logs / artifacts may use smaller practical limits — check OpenAPI 

Clients must not request an unbounded page. Large exports are jobs, not `limit=999999`.

---

## 11. Concrete content lists

### 11.1 Unit returned

Each list item is one **content instance** — a full `memorix-record/2` for a fixed `(objectType, contentType)` (and discriminator when required).

Independent content instances have **independent revisions**. Listing `work-items` + `snapshots` does not return workflow siblings; compose or separate lists for that.

### 11.2 Typical ops queries

| Intent | How |
|---|---|
| All WI snapshots | `objectType=work-items&contentType=snapshots` |
| Raw landing only | `contentType=raw` |
| One analysis type | Discriminated content + discriminator filter/value |
| Decisions / workflow / context | Their content types |
| Modified after time | Filter on allowed `_system.modifiedAt` / business field if permitted |
| Lifecycle state | Filter on allowed lifecycle / `_system.state` paths |

```ts
// Conceptual package iteration — preserve exact query between pages
let cursor: string | undefined;
do {
 const page = await reader.listContent(scope, {
 objectType: "work-items",
 contentType: "snapshots",
 filters: [{ field: "data.status", op: "eq", value: "in-progress" }],
 sort: [{ field: "recordId", direction: "asc" }],
 limit: 50,
 cursor,
 });
 for (const item of page.items) {
 await handle(item); // e.g. WI-100 snapshot
 }
 cursor = page.nextCursor;
} while (cursor);
```

HTTP equivalent: honor `records` + `pageInfo.nextCursor` until null.

---

## 12. Subject and composition lists

### 12.1 Composition is not a silent list join

```http
POST /api/data/compose
```

```json
{
 "recordId": "wi-100",
 "explicit": true,
 "contentTypes": ["snapshots", "workflow", "raw"]
}
```

Rules:

- `explicit: true` is required 
- Response keeps **arrays per content type** (including singletons) 
- Missing siblings are absent arrays / warnings — not invented empties pretending to be writes 
- Composition does **not** mutate storage 
- There is no “compose every subject in the org” silent list join on `GET /api/data/content`

For AI / agent layers that need a **paginated** multi-CT payload page, use the explicit list projection:

```http
POST /api/data/compose/data/list
```

```json
{
  "objectType": "work-items",
  "leadingContentType": "snapshots",
  "contentTypes": ["snapshots", "workflow", "analysis"],
  "filter": { "data.status": "open" },
  "sort": [{ "field": "recordId", "direction": "asc" }],
  "limit": 50
}
```

Rules:

- **Leading CT only** receives filter / sort / cursor / limit 
- Sibling CTs are attached per page row `recordId` (batched; missing siblings → empty arrays) 
- Response items are **`.data` only** (no envelopes) — use full compose for revision identity 

### 12.2 Batch composition

If a batch-compose endpoint is not in OpenAPI, **do not** invent unbounded N+1 compose loops in UI code. Prefer:

1. Paginate the driving content list (e.g. open work-items) 
2. Compose **on demand** for the visible subject 
3. Or run a pipeline that materializes a view/artifact 

---

## 13. Discriminated-instance lists

Multi-instance content types (analyses, decisions, discoveries) use a **public discriminator value**.

| Concern | Rule |
|---|---|
| List every instance of a CT | Concrete list for that `contentType` |
| Filter / sort by discriminator | Use the public field path from metadata |
| Duplicate discriminator | Writer / profile rules prevent illegal duplicates |
| Revisions | Each discriminated instance has its own revision 
| Singletons vs multi | Compose still returns **arrays**; get-by-id may require discriminator |

Never use internal storage keys as discriminator values in filters.

---

## 14. Abstract-union lists

### 14.1 People is not a collection

```text
People = employees ∪ contractors
 (metadata bindings + mappings)
```

- No People Mongo collection 
- No abstract `recordId` namespace — Alex remains `employee-10` with `objectType: "employees"` 
- Each result retains concrete identity 
- Member collections are queried independently and **merged deterministically** 
- Duplicate `recordId` values must not appear twice in one union page stream 
- `agentIds[]` may change the **effective** union; org data visibility stays org-scoped 

### 14.2 Pushdown

| Binding kind | Filter/sort |
|---|---|
| Direct property bindings | Prefer full pushdown |
| Mapping-derived / constants / templates / transforms | May be non-pushdown |
| Non-pushdown plan | Rejected as `READ_QUERY_NOT_PUSHDOWN` (or equivalent) — **not** a silent full scan |

For every abstract query shape, the platform classifies: fully pushed down · bounded post-process · rejected. Clients treat rejection as “refine the query,” not “retry harder.”

### 14.3 OpX example

List People, then open Alex’s concrete employee snapshot and contractor peers without ever writing a `People` row:

```http
GET /api/data/abstract?abstractType=People&limit=50
GET /api/data/content?objectType=employees&contentType=snapshots&id=employee-10
```

---

## 15. Relationship lists

### 15.1 Traversal forms

| Form | Meaning |
|---|---|
| Forward | From Alex → assigned work items |
| Inverse | Into WI-100 ← assignees |
| For-record | All links touching a record |
| By-definition | All links for one `relationshipDefinitionId` |
| Self / undirected | One physical link may appear from either traversal direction — not a duplicate store row |

### 15.2 Item shape (read model)

```ts
{
 relationshipId: string;
 relationshipDefinitionId: string;
 fromRecordId: string;
 toRecordId: string;
 relatedRecordId: string;
 traversal: "forward" | "inverse";
 path?: string;
 targetStatus: "available" | "unresolved";
 target?: /* virtual concrete expansion */;
 abstractTarget?: /* virtual abstract expansion */;
}
```

Clarifications:

- Inverse traversal ≠ duplicate link storage 
- Relationship pagination is independent of content pagination 
- Reading relationships does not bump source content revision 
- Ad-hoc `PUT/DELETE` on `/api/relationships/links` → **405**

### 15.3 Expansion lists

Options (package): `include: true`, `expandContentTypes`, `expandAbstractTypes`, `depth` (depth > 1 rejected → `READ_RELATIONSHIP_DEPTH`), `limit`, `cursor`.

| Mode | Behavior |
|---|---|
| References only | Links without target payloads |
| Expand selected CTs | Load current target content via unified reader |
| Abstract target expansion | Project via abstract reader |
| Unresolved | First-class `targetStatus: "unresolved"` |
| Fan-out / depth | Bounded; excess → error |

Expansion is **per get / per relationship page**, not a silent list-side join that rewrites stored sources.

### 15.4 Related-property filtering

Two-phase **bounded** plan:

1. Query candidate **target** records (hard `relatedScanLimit`) 
2. Match relationships for those targets against the subject 

Diagnostics include plan type, scan limit, candidates matched, relationships matched, rejection reason. Unbounded related-property queries are **rejected** (`READ_RELATIONSHIP_UNBOUNDED`), never silently executed.

OpX example: “work items assigned to people whose `data.role` exists” is a related-property query — not a client-side Cartesian join.

---

## 16. Metadata lists

| Mode | Behavior |
|---|---|
| Raw metadata for one agent | Pack-local definitions |
| Effective / inherited | Child overrides + inheritance path |
| Multi-agent combined | Deterministic merge for `agentIds[]` |
| Conflicts | Surfaced — not ordered away by array position |
| Ordering | Stable by kind / id |

Use metadata lists to learn allowed query paths, abstract members, and relationship definitions **before** building filters. Do not hardcode Mongo collection names from Studio screenshots.

---

## 17. Operational lists

| Surface | Filters / order (typical) |
|---|---|
| Memory pulls / runs | Time, sourceId, status |
| Quarantine | Pull id, reason, time |
| Pipeline runs / steps / attempts | runId, status, retry linkage |
| Artifacts / DataRefs | runId; respect retention / expiry |
| Relationship verify/rebuild | definitionId; confirmation flags on mutating ops |
| Intelligence proposals | Profile / proposal ids — never auto-install |
| Data journey | Object-types / journeys selectors; matrix & coverage results; evidence cells — not subject pages |

Rules:

- Cross-org isolation still applies 
- Large logs are artifacts, not inline list payloads forever 
- Deleted/expired artifacts → not-found / expired errors 
- Operational rows are evidence of work — they are not substitutes for subject content lists 
- `/api/data-journey/*` is read-only evidence/coverage — never invent cells the descriptors do not expose 
- Process debug (`/health`, `/_live`) is **not** a list API — see [Platform Overview](../../00-platform-overview/developers/BOOK.md); remote clients do not install ports kits
---

## 18. Counts, search, and views

### 18.1 Counts

| Capability | Status |
|---|---|
| Page item count | Always available as `records.length` / `items.length` |
| Exact total | **Do not assume** — often absent |
| Estimated total | Only if OpenAPI documents it |
| Facets / group-by / distinct / time buckets | Not a general public analytics API unless a specific endpoint says so |

Do not calculate expensive totals in a hot request path by walking every cursor page “just to show a number.”

### 18.2 Search

| Kind | Public contract |
|---|---|
| Exact SafeFilter | Yes |
| Prefix / full-text / fuzzy / vector / regex | **Not** general public features — do not document Mongo regex as product search |

If a specialized search endpoint appears in OpenAPI later, follow that operation — do not invent one.

### 18.3 Views and projections

- Metadata-defined views select presentation fields 
- Server-owned identity / revision fields remain visible 
- Projection does not mutate storage and does not create new content records 
- Projections must not expose credentials or internal storage fields 

---

## 19. Batch reads and batch writes

### 19.1 Batch reads

Inventory what OpenAPI actually offers (batch get by addresses, artifact resolution, etc.). For each supported batch:

- maximum batch size 
- ordering / duplicate input handling 
- per-item success vs fail-fast 
- cross-object-type / cross-category rules 
- cross-org prohibition 
- response-size limits 

If no batch-get exists, the accepted pattern is **bounded parallel gets** with a client-side concurrency cap — still through HTTP — not a Mongo `$in` on `_id`.

### 19.2 Batch writes

Public single-record writes: `add` | `upsert` | `patch` | `replace` | `remove` with `absent` or exact `revision`.

| Question | Answer |
|---|---|
| General multi-row atomic batch write? | **Do not assume** |
| Partial success? | Belongs to **pipeline** semantics |
| Global atomicity across OT/CT? | Not implied |
| Ad-hoc bulk Mongo endpoint? | Forbidden |

Direct clients that need bulk mutation use the **pipeline runtime** (bounded steps, retries, artifacts), not a home-grown multi-write loop without preconditions.

---

## 20. Large exports, streaming, and subscriptions

### 20.1 Export pattern

Prefer:

1. Start an asynchronous operation / pipeline run 
2. Internally read bounded pages 
3. Write a durable artifact / DataRef 
4. Poll operation status 
5. Download/stream the artifact through the service 
6. Honor expiry / retention metadata 

Do **not** support as product behavior: `limit=unbounded`, direct DB dumps, unrestricted browser memory loading, cursor bypass, or collection-name access.

### 20.2 Streaming / realtime

Document only what exists. Canonical observation is often **polling** run status with backoff. Do not invent WebSocket / SSE guarantees. Recommended client pattern: exponential backoff, honor terminal statuses, store an opaque cursor/`since` only if the endpoint defines one.

---

## 21. Client-side iteration patterns

### 21.1 Safe page loop (HTTP)

```ts
async function iterateWorkItemSnapshots(baseUrl: string, headers: HeadersInit) {
 let cursor: string | null = null;
 const filter = encodeURIComponent(
 JSON.stringify([{ field: "data.status", op: "eq", value: "in-progress" }]),
 );
 const sort = encodeURIComponent(
 JSON.stringify([{ field: "recordId", direction: "asc" }]),
 );

 for (;;) {
 const qs = new URLSearchParams({
 objectType: "work-items",
 contentType: "snapshots",
 limit: "50",
 });
 // Pass filter/sort (SafeFilter / SafeSort JSON) — wired on GET /api/data/content.
 qs.set("filter", filter);
 qs.set("sort", sort);
 if (cursor) qs.set("cursor", cursor);

 const res = await fetch(`${baseUrl}/api/data/content?${qs}`, { headers });
 if (!res.ok) throw new Error(await res.text());
 const body = await res.json();

 for (const record of body.records ?? []) {
 await handle(record); // idempotent on recordId+revision
 }

 cursor = body.pageInfo?.nextCursor ?? null;
 if (!cursor) break;
 }
}
```

### 21.2 Checklist

- Preserve the **exact** query between pages 
- On process restart, reuse stored cursor **only** with the same shape; on mismatch, restart 
- Avoid duplicate side effects (upsert by business key / revision) 
- Iterate abstract unions with abstract cursors — do not merge concrete pages yourself unless you reimplement the merge contract 
- Paginate relationships independently from content 
- Prefer export jobs for huge extracts 

---

## 22. Caching

| Topic | Guidance |
|---|---|
| List pages | Generally treat as **non-authoritative** caches; short TTL if any |
| Cursor pages | Do not cache page N as forever-true |
| Metadata | Cache with checksum / pack version invalidation |
| ETag / If-None-Match | Only if OpenAPI documents it |
| Relationship expansions | Become stale when targets change — re-expand when correctness matters |
| Operational lists | Prefer fresh reads; runs grow while you watch |

Clients must not assume a cached expansion of Alex→WI-100 is current forever.

---

## 23. Errors and recovery

| Code / class | HTTP (typical) | Retry? | Action |
|---|---|---|---|
| Validation / `READ_QUERY_INVALID` | 400 | No | Fix filter/sort body |
| `READ_QUERY_INJECTION` | 400 | No | Remove illegal paths/operators |
| `READ_QUERY_FIELD_FORBIDDEN` | 400 | No | Use metadata-allowed paths |
| `READ_QUERY_NOT_PUSHDOWN` | 400 | No | Narrow abstract filters/sorts |
| `READ_CURSOR_INVALID` | 400 | No | Restart pagination |
| `READ_CURSOR_MISMATCH` | 400 | No | Restart with consistent query |
| `READ_RELATIONSHIP_DEPTH` | 400 | No | Keep depth at 1 |
| `READ_RELATIONSHIP_UNBOUNDED` | 400 | No | Lower scan / add filters |
| `READ_NOT_FOUND` | 404 | No | Distinct from empty list |
| Revision conflict | 409 | After re-read | Merge; retry write |
| Metadata conflict | 4xx | No | Fix agent pack / ids |
| Rate limit / overload | 429 / 503 | Yes, backoff | Cap parallelism |

Partial batch failure → inspect per-item results; do not blindly retry successful items.

---

## 24. Performance contract

| Limit | Typical accepted value |
|---|---|
| Default page size | 50 |
| Max page size (content / rel) | 200 |
| Related-property scan | Explicit bound ≤ 200 (route clamps) |
| Expansion depth | 1 |
| Filter / sort fields | Keep small; respect metadata allow-lists |
| Batch size | Per OpenAPI — never unbounded |
| Request timeouts | Client-defined; prefer smaller pages under load |

Distinguish: **hard contractual maximum** · **deployment configurable maximum** · **current default**. Prefer diagnostics over silent truncation.

---

## 25. Consistency and concurrent mutation

| Scenario | What may happen | Safe client response |
|---|---|---|
| Insert between pages | New WI appears later | Accept or re-scan with watermark |
| Delete between pages | Shorter later page | Idempotent skips |
| Sort field updated | Item may move | Idempotent processing |
| Target updated during expansion | New target payload | Re-expand when needed; link unchanged |
| Abstract membership metadata changes | Union membership shifts | Restart abstract iteration |
| Relationship rebuild mid-pagination | Link set changes | Restart relationship cursor |
| Workflow revision while listing | Sibling revisions diverge | Address by content type + revision |
| Operational run grows steps | Later pages see new steps | Expected for live runs |

Re-read after write before assuming list freshness in UIs.

---

## 26. Decision trees

### 26.1 Which list API?

```text
Need more than one resource?
├─ Concrete OT+CT pages → GET /api/data/content
├─ Union across concrete types → GET /api/data/abstract
├─ Siblings of one subject → POST /api/data/compose (explicit)
├─ Links / expansions → /api/relationships/query (+ related-property)
├─ Type catalogs → /api/metadata/...
├─ Evidence / coverage → /api/data-journey/*
└─ Runs / quarantine / artifacts → Memory / pipelines / intelligence routes
```

### 26.2 Filter vs abstract vs related-property

```text
Filter on fields of the listed records?
└─ SafeFilter on that list

Filter on fields of *related* targets?
└─ related-property (bounded) — not client Cartesian join

Need employees ∪ contractors as one stream?
└─ abstract People — not a People collection
```

### 26.3 Pagination vs export

```text
Interactive UI / modest backfill?
└─ Cursor pages (≤200)

Huge extract / overnight job?
└─ Pipeline / export artifact — not unbounded list
```

---

## 27. Antipatterns

| Antipattern | Do this instead |
|---|---|
| Parse / forge cursors | Treat as opaque; restart on mismatch |
| `limit` enormous to “get all” | Page or export job |
| Client-merge by copying target `.data` onto source | Relationship expand / compose |
| Root `associated*` storage | Four-field links only |
| Abstract collection writes | Concrete writes or `patchAbstract` |
| Direct Mongo domain reads/writes | `memorix-service` / `@x12i/memorix-data` |
| Silent N+1 compose for entire org | Paginate + on-demand compose / pipeline |
| Unbounded related-property scan | Bound + refine filters |
| Assume totals always exist | Use page length; request analytics only where documented |
| Cache expansions forever | Re-expand when correctness matters |
| Use live customer orgs for acceptance | Fresh `sandbox*` + `agentIds: ["opx"]` |
| Ad-hoc multi-write without preconditions | Pipeline batch semantics + revisions |

---

## 28. SDK conveniences (when present)

Official helpers should expose:

- `listPage` / `iterateAll` (cancellation-aware, never silent unbounded) 
- `batchGet` with partial-failure visibility 
- Typed filter / sort builders matching SafeFilter / SafeSort 
- Opaque cursor wrappers 
- Abstract / relationship / operational iterators 
- Export helpers 

SDKs must preserve cursor opacity and query shape, surface diagnostics, never silently retry stale writes, and never hide partial failures.

---

## 29. Conformance matrix (notes)

For **every** list endpoint, acceptance should cover:

| Case | Expectation |
|---|---|
| Empty result | 200 + empty array + null cursor |
| One page / multi page / exact boundary | Stable order; final null cursor |
| Equal sort values | Tie-breaker prevents reshuffle under quiet data |
| Malformed / mismatched cursor | Explicit error; restart |
| Max / invalid limit | Clamp or validate per contract |
| Null vs missing filters | Distinct behavior |
| Org isolation | No cross-org leakage |
| Multi-agent metadata | Effective union/defs; conflicts visible |
| No Mongo injection | `$` / `_id` / operator smuggling rejected |
| Discriminated / abstract merge | Deterministic; no dup `recordId` in union stream |
| Forward/inverse relationships | Independent pagination; unresolved first-class |
| Related-property bounds | Reject unbounded |
| Operational growth | Later pages may include new rows |
| Batch partial success | Visible per item |
| Large export | Artifact path, not unlimited list |

Classify every doc claim as: guaranteed public contract · current default · configurable limit · implementation detail · unsupported. Never present an implementation detail as a client guarantee.

---

## 30. Source-of-truth rule

Each claim should be traceable to:

1. Accepted OpenAPI operation (`GET /api/openapi.json`) 
2. Public schema (`PageInfo`, `SafeFilter`, record envelopes) 
3. Route handler (`memorix-service/src/routes/*`) 
4. Canonical package (`@x12i/memorix-data` query/reader/relationships) 
5. Tests / gate decisions 

When docs disagree with runtime, prefer **implemented contracts and tests** and file the contradiction — do not silently pick a side in application code.

---

## 31. Quick opx journey (lists edition)

1. Install opx pack into fresh `sandbox*` with `agentIds: ["opx"]`. 
2. List `work-items` / `snapshots` until WI-100 appears; follow `nextCursor`. 
3. Compose WI-100 with `explicit:true` — siblings stay arrays. 
4. List abstract `People`; find Alex; note concrete `objectType: employees`. 
5. Query relationships for Alex (forward) and WI-100 (inverse); expand snapshots. 
6. Related-property: find assignments whose target snapshots match a bounded filter. 
7. Patch Alex’s snapshot; re-expand — link ids unchanged, target payload current. 
8. Start a pipeline export instead of holding an overnight cursor. 

---

## Next

- [Access patterns decision guide](../../04-data-access-patterns/developers/BOOK.md) — which read shape to pick 
- [Metadata, agents, abstracts](../../05-metadata-agents-abstracts/developers/BOOK.md) — bindings and effective catalogs 
- [Relationships & Memory](../../06-relationships-and-memory/developers/BOOK.md) — four-field links and pulls 
- [Pipelines](../../08-pipelines/developers/BOOK.md) — bulk mutation and export jobs 
- [Migration & troubleshooting](../../13-migration-troubleshooting/developers/BOOK.md) — conflicts and recovery 

*End of Memorix Runtime Lists, Queries, Pagination & Bulk Access (Developers).*
