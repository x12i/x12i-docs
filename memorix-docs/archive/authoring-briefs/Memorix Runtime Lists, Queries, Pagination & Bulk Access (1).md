# **Memorix Runtime Lists, Queries, Pagination & Bulk Access**

It should cover every operation that returns or processes more than one thing—not only record lists.

Use this after G10 is accepted:

Create the canonical Memorix Runtime Lists, Queries, Pagination & Bulk Access documentation bundle from the G10-accepted tree.

This complements:

\- Memorix Format for Dummies 
\- Memorix Runtime Data Client Guide

Its purpose is to completely document how runtime clients retrieve, filter, sort, paginate, merge, count, expand and process collections of Memorix resources.

Do not invent operators or guarantees. Extract the exact accepted behavior from:

\- memorix-service OpenAPI 
\- route handlers 
\- @x12i/memorix-data query implementation 
\- abstract-union reader 
\- relationship reader/store 
\- Memory operational stores 
\- pipeline operational stores 
\- intelligence artifact/proposal stores 
\- accepted contracts and tests

Produce:

1\. MEMORIX-RUNTIME-LISTS-AND-QUERIES.md 
2\. MEMORIX-LIST-ENDPOINT-INVENTORY.json 
3\. MEMORIX-QUERY-OPERATOR-CATALOG.json 
4\. MEMORIX-CURSOR-AND-PAGINATION-CONTRACT.json 
5\. MEMORIX-LIST-EXAMPLES.json 
6\. MEMORIX-LIST-ERROR-CATALOG.json 
7\. MEMORIX-LIST-CONFORMANCE-TESTS.md 
8\. MEMORIX-BULK-AND-EXPORT-CONTRACT.md

Every rule must cite:

\- OpenAPI operation ID 
\- request/response schema 
\- handler 
\- canonical package implementation 
\- test 
\- accepted gate

If two list endpoints behave differently without a deliberate reason, record the inconsistency as a review issue rather than hiding it.

A. Complete list-endpoint inventory

Inventory every client-visible operation that returns multiple resources.

Metadata:

\- agents 
\- raw agent metadata 
\- effective definitions 
\- object types 
\- content types 
\- abstract types 
\- abstract bindings 
\- relationship definitions 
\- mappings 
\- views 
\- sources 
\- services 
\- pipelines 
\- schedules 
\- metadata validation diagnostics 
\- inheritance/conflict provenance

Data:

\- concrete content instances 
\- subjects 
\- content types registered for a subject 
\- discriminated instances 
\- composed subject content 
\- abstract union records 
\- raw content 
\- snapshots 
\- workflow/context 
\- analysis/decision/discovery instances

Relationships:

\- forward relationships 
\- inverse relationships 
\- all relationships for a record 
\- relationships by definition 
\- unresolved relationships 
\- expanded relationships 
\- related-property query results 
\- relationship verify/rebuild diagnostics

Memory:

\- sources 
\- pulls 
\- run history 
\- checkpoints 
\- quarantined items 
\- context-expiry results

Pipelines/operations:

\- pipeline definitions 
\- schedules 
\- runs 
\- steps 
\- attempts 
\- partial-batch results 
\- failures 
\- retries 
\- artifacts/DataRefs

Intelligence:

\- profiles 
\- proposals 
\- insufficient-evidence results 
\- comparisons 
\- recorded adapter artifacts

For every operation record:

\- route 
\- operation ID 
\- resource returned 
\- scope requirements 
\- allowed filters 
\- allowed sorts 
\- default sort 
\- pagination method 
\- default/max page size 
\- cursor shape 
\- response envelope 
\- total-count behavior 
\- consistency guarantees 
\- expansion/projection options 
\- errors 
\- performance limits

B. Common list response contract

Document the exact accepted response envelope.

Identify fields such as:

\- \`items\` 
\- \`pageInfo\` 
\- \`nextCursor\` 
\- \`hasMore\` 
\- \`limit\` 
\- diagnostics 
\- query-plan information 
\- unresolved counts 
\- partial-result indication 
\- request/correlation ID

Do not assume all fields exist. Extract them from the accepted API.

Determine whether list endpoints use one common envelope. If not, create a comparison matrix and identify which differences are intentional.

Clarify:

\- an empty list is normally successful 
\- missing single resource differs from empty list 
\- cursor is omitted/null when exhausted 
\- relationship pagination is independent from source-content pagination 
\- expanded target content does not become part of the stored source 
\- totals may be absent even when pagination is supported

C. Exact query grammar

Produce the definitive operator catalog.

For each supported operator document:

\- public name 
\- JSON/request shape 
\- supported value types 
\- applicable field types 
\- null/missing behavior 
\- array behavior 
\- index/pushdown support 
\- whether allowed for concrete, abstract, relationship and operational queries 
\- error code when invalid

Inspect and document whether these exist—do not assume:

\- equality 
\- inequality 
\- greater/less than 
\- greater-or-equal/less-or-equal 
\- \`in\` 
\- \`not-in\` 
\- exists/missing 
\- explicit null 
\- string contains/prefix 
\- array contains/any/all 
\- range 
\- compound AND 
\- compound OR 
\- negation 
\- full-text search 
\- regex 
\- date/time comparisons

Explicitly list unsupported operators.

Document whether implicit casting occurs.

Prefer the safe rule:

\- \`"10"\` is not automatically the number \`10\` 
\- ISO date strings are not silently interpreted unless the schema/operator says so 
\- invalid mixed-type comparison fails clearly

D. Field-path rules

Document which paths clients may query:

\- envelope fields 
\- \`concept.\*\` 
\- \`data.\*\` 
\- selected \`\_system.\*\` 
\- discriminator paths 
\- abstract properties 
\- expanded target properties 
\- operational fields

Cover:

\- dot-path syntax 
\- nested objects 
\- nested arrays 
\- escaped/special field names 
\- maximum depth 
\- unknown paths 
\- forbidden internal paths 
\- Mongo \`\_id\` 
\- internal storage keys 
\- prototype-pollution paths 
\- \`$\` Mongo operators

Clients must never query internal Mongo fields unless an accepted public field explicitly represents the same concept.

E. Missing, null, empty and absent

Define exact behavior for:

\- property missing 
\- property present as \`null\` 
\- empty string 
\- empty object 
\- empty array 
\- content instance missing 
\- subject reserved but empty 
\- unresolved relationship target

Filters must not silently treat all these as the same condition.

Include truth tables for each relevant operator.

F. Sorting

Document:

\- allowed sort paths 
\- ascending/descending representation 
\- default sort 
\- multi-field sorting 
\- stable tie-breaker 
\- null ordering 
\- missing-field ordering 
\- string case/collation behavior 
\- numeric sorting 
\- ISO timestamp sorting 
\- array-field sorting 
\- discriminator sorting 
\- abstract union sorting 
\- related-target-property sorting

Every paginated sort needs a deterministic tie-breaker.

The tie-breaker may be encoded inside the cursor, but clients must not depend on internal \`\_id\` or storage keys.

Document whether multi-sort is supported. If it is not, say so explicitly.

G. Cursor contract

Freeze the public cursor rules:

\- opaque to clients 
\- versioned 
\- encoded safely 
\- bound to query shape 
\- bound to filters 
\- bound to sort 
\- bound to scope where appropriate 
\- bound to object/content/abstract/relationship definition 
\- includes deterministic continuation position 
\- contains no credentials or unrestricted payload 
\- cannot be edited/reused with another query

Document exact errors for:

\- malformed cursor 
\- unsupported cursor version 
\- cursor/query mismatch 
\- cursor/sort mismatch 
\- cursor/scope mismatch 
\- expired cursor if expiry exists 
\- cursor referring to removed data 
\- cursor from another endpoint

Clients must restart a query when its shape changes.

H. Pagination guarantees

Document what is and is not guaranteed.

Answer explicitly:

\- Are pages snapshot-consistent? 
\- Can concurrent inserts appear in later pages? 
\- Can concurrent deletes shorten later pages? 
\- Can updates move an item across sort boundaries? 
\- How are duplicates prevented? 
\- How are gaps prevented? 
\- Is there a snapshot/read token? 
\- Is pagination forward-only? 
\- Is reverse pagination supported? 
\- Can clients safely resume after process restart? 
\- How long may a cursor be retained? 
\- Does metadata change invalidate an abstract cursor?

Do not promise snapshot isolation unless it exists.

Provide safe client guidance for both:

\- stable data during iteration 
\- concurrently changing data

I. Page-size behavior

Document:

\- default page size 
\- maximum page size 
\- minimum value 
\- zero/negative values 
\- excessive values 
\- server clamping versus rejection 
\- resource-specific limits 
\- expanded-relationship limits 
\- abstract-union limits 
\- operational-log limits

Explain why clients must not request an unbounded page.

J. Concrete content lists

Document the precise unit returned:

\- subject 
\- content instance 
\- content-type instance 
\- discriminated instance

Explain how clients list:

\- all snapshots of one object type 
\- raw content 
\- one content type 
\- all analysis instances 
\- one analysisType 
\- decision instances 
\- workflow/context instances 
\- records modified after a time 
\- records with a lifecycle state

Clarify that independent content instances have independent revisions.

K. Subject and composition lists

Determine whether the API supports:

\- listing subject identities 
\- listing registered content types per subject 
\- composing one subject 
\- composing many subjects 
\- requesting selected sibling content for a list

If batch composition exists, document:

\- bounds 
\- ordering 
\- missing siblings 
\- per-subject errors 
\- payload-size limits 
\- pagination interaction

If batch composition does not exist, explicitly document the supported alternative. Do not encourage unbounded client-side N+1 reads.

L. Discriminated-instance lists

Document:

\- listing every instance of one content type 
\- filtering by discriminator 
\- sorting by discriminator 
\- default discriminator behavior 
\- duplicate discriminator prevention 
\- independent revisions 
\- deterministic ordering 
\- singleton versus multi-instance response differences

Clients must use the public discriminator value, never the internal storage key.

M. Abstract-union lists

This requires its own detailed section.

Explain:

\- People is employees ∪ contractors 
\- there is no People collection 
\- each item retains concrete recordId/objectType 
\- member collections are queried independently 
\- results are merged deterministically 
\- duplicate recordIds cannot appear 
\- cross-collection pagination must avoid gaps/duplicates 
\- metadata determines union members 
\- agentIds\[\] may change the effective union definition 
\- org data visibility remains unchanged

Document pushdown behavior:

\- directly bound properties 
\- mapping-derived properties 
\- constants 
\- templates 
\- transforms 
\- non-pushdown filters 
\- non-pushdown sorts

For every abstract query shape say whether it is:

\- fully pushed down 
\- bounded post-processing 
\- rejected as \`READ\_QUERY\_NOT\_PUSHDOWN\` or equivalent

Do not silently scan every union member when the plan is unbounded.

N. Relationship lists

Document all traversal forms:

\- forward 
\- inverse 
\- for-record 
\- by-definition 
\- self-links 
\- undirected 
\- multiple definitions between the same records

Response items should explain:

\- relationshipId 
\- relationshipDefinitionId 
\- fromRecordId 
\- toRecordId 
\- relatedRecordId 
\- traversal 
\- path 
\- targetStatus 
\- optional virtual target

Clarify:

\- one physical undirected link can appear from either traversal direction 
\- inverse traversal does not mean a duplicate link 
\- relationship result pagination is independent 
\- source-content revision is not changed by relationship reads

O. Relationship expansion lists

Document:

\- include references only 
\- expand selected target content types 
\- abstract target expansion 
\- unresolved targets 
\- target updates during pagination 
\- depth limit 
\- fan-out limits 
\- per-target content limits 
\- missing content type behavior

If one source has many relationships, expansion must remain independently paginated and bounded.

P. Related-property filtering and sorting

Document the two-phase bounded plan:

1\. Query candidate target records. 
2\. Match relationships for those targets.

Expose/describe diagnostics such as:

\- plan type 
\- related scan limit 
\- related candidates examined 
\- related candidates matched 
\- relationships matched 
\- truncation/rejection reason

Document:

\- allowed target fields 
\- supported concrete/abstract targets 
\- sort semantics 
\- maximum candidate scan 
\- behavior when plan is unbounded 
\- whether total count is available

Unbounded related-property queries must be rejected, not silently executed.

Q. Metadata lists

Document differences between:

\- raw metadata for one agent 
\- inherited/effective metadata 
\- combined multi-agent metadata 
\- deduplicated definitions 
\- child overrides 
\- unrelated-agent conflicts 
\- provenance/inheritance path

Specify deterministic ordering by kind/ID.

A metadata conflict must be surfaced as an error/diagnostic, not silently resolved by agentIds array order.

R. Operational lists

Document pagination/filtering for:

\- runs 
\- steps 
\- attempts 
\- failures 
\- artifacts 
\- Memory pulls 
\- quarantine 
\- relationship rebuild/verify runs 
\- intelligence proposals

Cover:

\- time ordering 
\- status filters 
\- run/source/pipeline/definition IDs 
\- retry relationships 
\- large logs/artifacts 
\- retention 
\- deleted/expired artifacts 
\- cross-org isolation 
\- captured context references

Operational list records are not domain subject records.

S. Counts, totals and aggregation

Inventory whether each endpoint supports:

\- exact total 
\- estimated total 
\- page item count only 
\- no total 
\- count by status 
\- count by content type 
\- count by discriminator 
\- relationship count by definition 
\- group/facet 
\- distinct values 
\- aggregate min/max 
\- time buckets

Do not calculate expensive totals automatically unless explicitly supported.

Explain:

\- where relationship analytics counts come from 
\- whether count uses indexes 
\- consistency of count versus paginated results 
\- limits on aggregate queries 
\- unsupported analytics

T. Search

Document whether clients can use:

\- exact field filters 
\- prefix search 
\- full-text search 
\- fuzzy search 
\- semantic/vector search 
\- regex

For each supported search type specify:

\- indexed fields 
\- ranking/order 
\- pagination 
\- query limits 
\- data categories 
\- abstract behavior 
\- relationship integration

If search is not implemented, say so directly. Do not document Mongo regex as a public search feature.

U. Views and projections

Document:

\- selecting a metadata-defined view 
\- selecting response fields 
\- server-owned required envelope fields 
\- projection of \`concept\`/\`data\` 
\- abstract projections 
\- relationship target projections 
\- composition projections

Clarify:

\- projection does not mutate storage 
\- fields required for identity/revision remain visible 
\- views do not become new content records 
\- projections cannot expose credentials/internal storage fields

V. Batch reads

Inventory supported batch operations:

\- batch get by record/content addresses 
\- batch get by recordId 
\- batch abstract reads 
\- batch relationship expansion 
\- batch artifact resolution

For each document:

\- maximum batch size 
\- ordering 
\- duplicate input handling 
\- per-item success/error 
\- fail-fast versus partial response 
\- cross-object-type rules 
\- cross-category rules 
\- cross-org prohibition 
\- response-size limits

W. Batch writes

Inventory whether public clients may perform:

\- batch add 
\- batch upsert 
\- batch patch 
\- batch remove 
\- pipeline-based batch mutations

Document:

\- absent/exact-revision precondition per item 
\- partial success 
\- idempotency 
\- atomic batch support 
\- unsupported atomic combinations 
\- retry of failed items 
\- revision result per successful item 
\- directory consistency 
\- maximum batch size

Do not imply global atomicity.

If general public batch writing is intentionally absent, direct clients to the accepted pipeline runtime rather than adding an ad-hoc bulk Mongo endpoint.

X. Large exports

Define the correct pattern for exporting large datasets.

Prefer:

\- asynchronous operation/run 
\- bounded page reads internally 
\- durable artifact/DataRef output 
\- operation status 
\- downloadable/streamable artifact through the service 
\- expiry/retention metadata

Do not support:

\- \`limit=unbounded\` 
\- direct database dumps 
\- unrestricted browser memory loading 
\- cursor bypass 
\- collection-name access

Document cancellation, failure, retry and partial artifact behavior if implemented.

Y. Streaming and subscriptions

Determine whether the accepted service supports:

\- HTTP streaming 
\- server-sent events 
\- WebSocket updates 
\- change subscriptions 
\- run-status polling only

Document only what actually exists.

If polling is canonical, specify:

\- recommended interval 
\- backoff 
\- terminal statuses 
\- cursor/since token 
\- response caching

Do not invent real-time guarantees.

Z. Client-side iteration patterns

Provide executable TypeScript examples.

Safe page iteration:

\`\`\`ts 
let cursor: string | undefined;

do { 
 const page \= await client.data.list({ 
 objectType: "work-items", 
 contentType: "snapshots", 
 filter, 
 sort, 
 cursor 
 });

 for (const item of page.items) { 
 await handle(item); 
 }

 cursor \= page.pageInfo.nextCursor; 
} while (cursor);

Also provide examples for:

* async iterator SDK 
* preserving the exact query between pages 
* process restart with stored cursor 
* restarting after cursor mismatch 
* avoiding duplicate side effects 
* handling concurrent updates 
* iterating abstract unions 
* independently paginating relationships 
* large export job instead of unlimited list

Examples must match the accepted SDK/OpenAPI exactly; the sample above is conceptual until verified.

AA. Caching

Document:

* whether list responses are cacheable 
* metadata checksum caching 
* cursor-specific caching 
* ETag/If-None-Match if supported 
* invalidation on writes 
* current relationship expansion behavior 
* why expanded target content may become stale in a client cache 
* whether operational lists should be cached

Clients must not assume a cached expansion is current forever.

AB. Errors and recovery

Include all list/query-specific errors:

* invalid filter 
* unsupported operator 
* invalid field path 
* type mismatch 
* unsafe query 
* unbounded plan 
* unsupported abstract pushdown 
* invalid sort 
* cursor malformed 
* cursor mismatch 
* cursor version unsupported 
* page size invalid 
* expansion depth exceeded 
* expansion fan-out exceeded 
* related scan limit exceeded 
* batch too large 
* partial batch failure 
* artifact expired/not found 
* metadata conflict

For each include:

* HTTP status 
* error code 
* retryable? 
* corrected client action 
* whether to restart pagination

AC. Performance contract

Document accepted limits and expected client behavior:

* default/max page sizes 
* maximum filter clauses 
* maximum sort fields 
* maximum query depth 
* maximum batch size 
* maximum expansion fan-out 
* related-property scan bound 
* abstract-union member bound 
* artifact inline threshold 
* export threshold 
* request/response byte limits 
* timeouts

Distinguish:

* hard contractual maximum 
* configurable deployment maximum 
* current implementation default

Clients should receive diagnostics rather than unexplained truncation.

AD. Consistency and concurrent mutation

Provide scenario tables for:

* record inserted between pages 
* record removed between pages 
* sort field updated between pages 
* target updated during relationship expansion 
* abstract membership metadata changed during iteration 
* relationship rebuild during pagination 
* workflow revision updated while listed 
* operational run receiving new steps during pagination

Document actual guarantees and safe client responses.

AE. SDK conveniences

If official SDKs exist or are generated, define:

* `listPage` 
* `iterateAll` 
* `batchGet` 
* typed filter builder 
* typed sort builder 
* cursor wrapper 
* abstract-list iterator 
* relationship iterator 
* operational-run iterator 
* export helper

SDKs must:

* preserve cursor opacity 
* preserve query shape 
* avoid automatic unbounded reads 
* expose cancellation 
* surface diagnostics 
* never silently retry stale writes 
* never hide partial failures

AF. Complete conformance matrix

For every list endpoint test:

* empty result 
* one page 
* multiple pages 
* exact page boundary 
* final empty cursor 
* stable ordering with equal sort values 
* malformed cursor 
* query mismatch 
* concurrent insert/update/delete behavior 
* maximum limit 
* invalid limit 
* null/missing behavior 
* org isolation 
* multi-agent metadata semantics 
* no Mongo injection 
* no duplicate/gap under supported guarantees

Additional specialized tests:

* discriminated instances 
* abstract union merge 
* forward/inverse relationships 
* unresolved expansion 
* related-property bounded plan 
* operational list growth 
* batch partial success 
* large export artifact

AG. Documentation source-of-truth rule

Each claim must point to:

* accepted OpenAPI operation 
* public schema 
* handler 
* canonical implementation 
* test 
* gate decision

Classify every statement as:

* guaranteed public contract 
* current default 
* configurable limit 
* implementation detail 
* unsupported

Never present an implementation detail as a client guarantee.

Do not finalize this bundle before G10 is Accepted because G10 freezes the one public list/query service boundary.

This guide should be kept separate because list and query behavior is large enough—and easy enough to get subtly wrong—that burying it inside the general runtime guide would create blind spots.

