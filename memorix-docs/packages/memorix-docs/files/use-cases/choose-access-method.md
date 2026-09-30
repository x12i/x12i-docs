# Choose the right access method

> **Use case id:** `choose-access-method`
> **Goal:** Map a task to best / acceptable / forbidden calls using the patterns matrix.
> **Audiences:** developers
> **Tags:** patterns, http

## Reading path

1. **Data Access Patterns** (developers) → chapters: `2-master-decision-matrix`, `5-exact-read-versus-list`, `25-decision-tree`

## From: Data Access Patterns — 2. Master decision matrix

For every runtime goal: preferred method, acceptable ad-hoc, forbidden method, and the consistency / retry story.

| Goal | Best | Acceptable | Forbidden | Consistency / retry |
|---|---|---|---|---|
| Read one known content instance | Service `GET /api/data/content` (exact) | In-process `@x12i/memorix-data` `getContent` | Mongo `findOne` | Current revision; retry transient failures |
| Find records matching fields | Bounded list/query + opaque cursor | Temporary ad-hoc filter with hard limit | Unbounded `listAll` / decoded cursors | Cursor contract; retry **same** query+cursor |
| Read all content about one subject | Explicit composition | Two–three independent exact gets | Flatten siblings into the snapshot; invent `associated*` | Current siblings; per-sibling revisions |
| Read a union such as People | Abstract list / get | Concrete lists + UI label (diagnosis only) | Abstract collection / abstract `recordId` | Metadata-dependent projection |
| Follow relationships | Relationship query / `expandRelationships` | Bounded investigation queries | Client-side org-wide joins; copied payloads | Current targets; unresolved stays unresolved |
| Read current related properties | Related-property / expansion APIs | Two bounded queries | Persist expanded targets on the source | Current; may go stale if cached naïvely |
| Process a small known set | Batch get (if exposed) or bounded list of addresses | Parallel exact gets with concurrency cap | Cartesian fan-out | Per-item |
| Process a large set | Pipeline + DataRef | Async export for reporting | Interactive mega-list | Captured/ledgered; retry failed items |
| Import external data | Memory pull → raw | Controlled source test via Memory | Direct snapshot insert from connector | Source cursor; resume committed cursor |
| Write one content instance | `patch` / `upsert` / `replace` / `remove` + precondition | Operator script through the same API | Blind replace; Mongo update | Exact revision; never blind-retry after stale |
| Update an abstract property | `patchAbstract` reverse write | Temporary concrete patch when mapping is clear | Writing an “abstract record” | Maps to one concrete revision |
| Modify many records | Pipeline / batch with per-item revisions | Capture-all-then-write for tiny sets | Client update-many; list-mutate active sort | Partial success ledger |
| Create relationships | Relationship engine (discover / materialize / rebuild) | Dry-run / verify | Manual link inserts; `associated*` | Idempotent materialization |
| Inspect execution history | Operations / pipeline / Memory APIs | Studio Operate views | Treating ledgers as subject content | Operational identity |
| Inspect evidence / expected slots | `/api/data-journey/*` (matrix, coverage, evidence) | Studio Explore evidence UI | Inventing cells; treating journey rows as subject content | Read-only; views = slots only |
| Export large data | Asynchronous export artifact | Paginated offline consumer with checkpoint | Single-request dump | Export contract |
| Investigate once | Bounded ad-hoc API query | Studio Explore | Direct Mongo shell | Read-only unless labeled write |
| Save a repeated query | Metadata-defined view | Temporary client query | Hardcoded DB query in the product | Versioned with metadata |
| Repeated business process | Pipeline definition | Scheduled Memory + pipeline | UI-embedded “batch engine” | Durable run ledger |
| Propose new object type | Intelligence proposal → human install | Export draft for review | Intelligence auto-publish / AI writing records | Proposal ≠ live metadata |
| Secret to connector | `credentialRef` | — | Secret in body / Memory payload | Never log credentials |

---

## From: Data Access Patterns — 5. Exact read versus list

| Situation | Use |
|---|---|
| Known `recordId` / content address | Exact get |
| Unknown `recordId`, known properties | List / query |
| Several known addresses | Batch get or parallel exact gets (capped) |
| Same subject, several sibling types | Composition |
| Abstract union | Abstract list |
| Different related subjects | Relationship traversal |
| Large unknown set | Pipeline / export |

**Why not list a known id?** A list walk is more expensive, harder to reason about under concurrency, and invites “first hit wins” bugs. Exact get is O(1) identity.

**Why not guess `recordId` from business fields?** External ids live under `concept.identifiers`. Guessing subject ids from titles or provider keys is unsafe; list/filter by identifier fields or resolve through Memory/mapping metadata instead.

**OpX example:** Host knows `WI-100`’s Memorix `recordId` → exact snapshot get. Host only knows provider work-item key → bounded list/filter on identifier fields, then exact get thereafter.

---

## From: Data Access Patterns — 25. Decision tree

```text
Do you know the exact content address?
├─ Yes → exact read / exact revision-safe write
└─ No → bounded list/query (then exact thereafter)

Do you need several content types for the same subject?
├─ Yes → composition
└─ No → keep exact content read

Do you need another subject?
├─ Existing semantic link → relationship traversal / expansion
├─ Investigating a possible link → bounded ad-hoc query
└─ Repeated meaningful join → relationship metadata + discovery

Is the write one small known instance?
├─ Yes → revision-safe direct write
└─ No → capture addresses → batch/pipeline

Does data come from an external source?
└─ Memory → raw first → pipeline promote

Is the work large, repeatable, scheduled, or retryable?
└─ Pipeline (DataRef + ledger)

Is this a one-off investigation?
└─ Bounded ad-hoc API query — never direct Mongo

Need evidence cone / expected slots for Explore?
└─ /api/data-journey/* (read-only) — see Runtime Data Client §17

Is this a reusable product screen/query?
└─ Metadata-defined view (not a hardcoded DB query)

Is this a metadata shape suggestion?
└─ Intelligence proposal → human install (never auto-publish)
```

Process debug (`/health`, `/_live`) is not an access pattern for domain data — see [Platform Overview](../../00-platform-overview/developers/BOOK.md). Remote clients do not install `@x12i/core-service` / ports kits.
---

## Also see

- **Runtime Data Client** (`02-runtime-data-client`) — Connection, scope, exact reads, writes, compose, abstracts, and client anti-patterns through Memorix Service / OpenAPI.
- **Lists, Queries, Pagination** (`03-lists-queries-pagination`) — List contracts, query grammar, cursors, page size, and multi-resource listing without foot-guns.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
