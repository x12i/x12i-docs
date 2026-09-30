# Use data-journey matrix and evidence APIs

> **Use case id:** `data-journey-evidence`
> **Goal:** Drive Explore/evidence UIs via /api/data-journey without inventing coverage rules.
> **Audiences:** developers
> **Tags:** data-journey, evidence, http

## Reading path

1. **Runtime Data Client** (developers) → chapters: `17-operational-clients`
1. **Data Access Patterns** (developers) → chapters: `19-observability`, `2-master-decision-matrix`

## From: Runtime Data Client — 17. Operational clients

Operational artifacts are **not** subject records.

Clients may:

- Start pipeline runs; inspect runs and step attempts
- Retry failed steps; resume runs
- Retrieve DataRef / artifacts
- Inspect captured run context
- Inspect Memory pulls and quarantine
- Inspect relationship verify/rebuild reports
- Inspect intelligence **proposals** (never auto-install)

Route families: `/api/pipelines` · `/api/memory` · `/api/relationships` · `/api/intelligence` · `/api/operations` · `/api/data-journey`.

### Data journey (evidence / Explore)

Read-only family for evidence cones and expected-vs-filled coverage (views as **slots only** — descriptors never invent available cells):

| Method | Path | Use |
|---|---|---|
| `GET` | `/api/data-journey/object-types` | Selector from effective metadata |
| `GET` | `/api/data-journey/journeys` | Real runs (+ fixture option when exposed) |
| `POST` | `/api/data-journey/matrix/query` | Sparse DB/SVC matrix from evidence |
| `POST` | `/api/data-journey/coverage` | Expected (views) − filled (evidence) |
| `GET` | `/api/data-journey/expected-slots` | Descriptor slots only |
| `GET` | `/api/data-journey/evidence/:ref` | Cell drill-down (values opt-in) |

Full Memory → pipeline → client-read narrative: [docs/runtime-data-journey.md](../../../docs/runtime-data-journey.md) (Act V). Package notes: `@x12i/memorix-data-journey` — remote apps call HTTP only.

### Partial failure

Do not blindly re-run an entire pipeline when one step failed — use the retry/resume operations for the failed step/run.

### Intelligence

Proposals are suggestions. Humans (or explicit install APIs) install metadata. Agents must not treat a proposal as already-published truth.

### OpX example

1. Memory pull lands Alex raw from opx-source.
2. Pipeline run promotes snapshot; one step fails validation.
3. Retry **that** step; retrieve artifact for the failed attempt.
4. Read the promoted (or still-raw) content via `/api/data` — do not confuse the artifact with the subject record.
5. Optionally query `/api/data-journey/coverage` for the same org/agents to see expected slots vs filled evidence.

---

## From: Data Access Patterns — 19. Observability

Every client pattern should carry enough identity to debug without opening Mongo:

- Correlation / request ID
- Run ID where async
- Step / attempt ID
- `recordId` / content address
- Expected and result revision
- `sourceId` / `pullId` where Memory
- `relationshipDefinitionId` where relationship operation
- Artifact reference where applicable

**Do not log:** credentials, unrestricted raw payloads, sensitive provider data unnecessarily, Mongo connection details.

---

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

## Also see

- **Lists, Queries, Pagination** (`03-lists-queries-pagination`) — List contracts, query grammar, cursors, page size, and multi-resource listing without foot-guns.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
