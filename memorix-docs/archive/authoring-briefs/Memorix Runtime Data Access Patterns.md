# **Memorix Runtime Data Access Patterns**

The other guides answer:

* What does the data mean? 
* How do lists, filters and cursors work?

This guide answers:

> Given a runtime task, which access method should a client use—and what is the best, acceptable ad-hoc, or forbidden approach?

Audience:

\- application developers 
\- agent runtimes 
\- backend services 
\- scripts and automation 
\- connector developers 
\- pipeline-step developers 
\- Studio/UI developers 
\- operators performing one-off investigations

This is a task-oriented guide.

It must explain every supported way to read and write Memorix at runtime, when to use each, tradeoffs, best practices, acceptable ad-hoc approaches and forbidden bypasses.

It complements:

\- Memorix Format for Dummies 
\- Memorix Runtime Data Client Guide 
\- Memorix Runtime Lists, Queries, Pagination & Bulk Access

Produce:

1\. MEMORIX-RUNTIME-DATA-ACCESS-PATTERNS.md 
2\. MEMORIX-RUNTIME-ACCESS-DECISION-MATRIX.json 
3\. MEMORIX-RUNTIME-RECIPES.json 
4\. MEMORIX-RUNTIME-ADHOC-COOKBOOK.md 
5\. MEMORIX-RUNTIME-ANTIPATTERNS.md 
6\. MEMORIX-RUNTIME-CLIENT-EXAMPLES/ 
7\. MEMORIX-RUNTIME-ACCESS-CONFORMANCE.md

Every supported pattern must cite:

\- OpenAPI operation ID 
\- SDK method 
\- handler 
\- canonical package operation 
\- relevant test 
\- accepted gate

A. Define the supported runtime boundary

All runtime clients use:

\`\`\`text 
Client 
→ memorix-service 
→ canonical runtime packages 
→ organization stores

Clients must never use:

* direct Mongo 
* collection names 
* Mongo `_id` 
* internal storage keys 
* internal package adapters as remote APIs 
* legacy Explorer/Hippox/associator routes 
* arbitrary relationship writes 
* arbitrary Mongo operators

Internal trusted packages may access adapters behind memorix-service, but ordinary external/runtime clients use the service or generated SDK.

B. Client types

Describe the appropriate access style for each client:

| Client type | Typical behavior |
| ----- | ----- |
| Interactive UI | Small pages, current reads, explicit user writes |
| Agent runtime | Bounded reads, composition/expansion, captured execution context |
| Backend service | Point reads/writes and bounded queries |
| Connector | Memory pull and raw landing |
| Pipeline step | DataRef inputs, canonical ports, idempotent writes |
| Batch job | Durable run, paginated input, partial-success ledger |
| Operator script | Bounded ad-hoc API calls with explicit scope |
| Export/report client | Asynchronous export/artifact rather than unlimited list |

C. Master decision matrix

For every runtime goal provide:

* preferred method 
* acceptable ad-hoc method 
* method to avoid 
* forbidden method 
* consistency behavior 
* retry behavior 
* size/fan-out limits

At minimum cover:

| Goal | Preferred |
| ----- | ----- |
| Read one known content instance | Exact content get |
| Find records matching fields | Bounded list/query |
| Read all content about one subject | Explicit composition |
| Read a union such as People | Abstract list |
| Follow relationships | Relationship traversal/expansion |
| Read current related properties | Bounded related-property query |
| Process a small known set | Batch get or bounded list |
| Process a large set | Pipeline/run with DataRef |
| Import external data | Memory pull |
| Write one content instance | Direct writer operation with precondition |
| Update an abstract property | Abstract reverse patch |
| Modify many records | Pipeline/batch with per-item revisions |
| Create relationships | Metadata-driven relationship engine |
| Inspect execution history | Operations API |
| Export large data | Asynchronous export artifact |
| Investigate something once | Bounded ad-hoc query |
| Save a repeated query | Metadata-defined view |
| Repeated business process | Pipeline definition |

D. Reading one known item directly

Document the fastest and safest point-read pattern.

Use when the client knows:

* recordId 
* objectType/content type where required 
* discriminator value where applicable

Explain:

* exact read does not compose 
* exact read does not expand relationships 
* response revision belongs to that content instance 
* missing content differs from missing subject 
* internal `_id` is irrelevant

Provide recipes for:

* snapshot 
* workflow 
* raw content 
* one analysisType 
* one decisionType 
* one abstract projection

E. Reading through lists

Use a list when the client needs to discover a set by:

* object type 
* content type 
* filter 
* sort 
* time 
* lifecycle state 
* discriminator 
* abstract membership

Explain the correct loop:

1. Construct one bounded query. 
2. Preserve its exact shape. 
3. Request one page. 
4. Process the page. 
5. Use the opaque next cursor. 
6. Continue until exhausted. 
7. Handle concurrent changes according to the documented consistency model.

Do not:

* decode cursors 
* change filters between pages 
* request an unbounded page 
* create a new query for every item unnecessarily 
* assume total count exists 
* assume pages are snapshot-isolated unless explicitly guaranteed

F. Choosing exact read versus list

Create a table:

| Situation | Use |
| ----- | ----- |
| Known recordId/content address | Exact get |
| Unknown recordId, known properties | List/query |
| Several known addresses | Batch get |
| Same subject, several sibling types | Composition |
| Abstract union | Abstract list |
| Different related subjects | Relationship traversal |
| Large unknown set | Pipeline/export |

Explain why using a list to retrieve one known record is usually inefficient and why guessing a recordId from business fields is unsafe.

G. Composition versus multiple reads

Preferred:

* request explicit composition when the client needs several sibling content types for one subject

Acceptable:

* separate exact reads when only one or two independently refreshed siblings are needed

Avoid:

* fetching every registered sibling automatically 
* flattening siblings into the snapshot 
* treating analysis/workflow as relationships 
* caching composition as a new authoritative record

Explain payload-size and freshness tradeoffs.

H. Relationships versus list joins

Preferred:

* use relationship traversal when the semantic link is materialized 
* use related-property query when filtering relationships by current target properties

Acceptable ad-hoc:

* bounded concrete queries to investigate a potential relationship

Forbidden:

* client-side full-organization joins 
* copying target payloads onto the source 
* creating root associated\* 
* persisting expanded targets 
* manually inserting relationship documents

If a repeated join represents real domain meaning, author relationship metadata and run discovery rather than repeatedly reproducing the join in client code.

I. Abstract versus concrete access

Use abstract reads when:

* the client wants a semantic union such as People 
* it needs the shared abstract property contract 
* concrete member identity must still be retained

Use concrete reads when:

* member-specific properties are needed 
* the client already knows the object type 
* a filter cannot be pushed through abstract bindings 
* an abstract mapping is not reversible

Explain that `agentIds[]` determines available abstract metadata but does not hide organization data.

J. Metadata-defined views versus ad-hoc queries

Ad-hoc query:

* useful for exploration 
* bounded 
* temporary 
* constructed by the client 
* not a reusable domain contract

Metadata-defined view:

* reusable 
* named 
* validated 
* versioned through installed metadata state 
* suitable for product screens and repeated agent behavior 
* consistent across clients

Recommend creating a view when:

* the same query/projection appears repeatedly 
* multiple clients need the same shape 
* the result has product meaning 
* the query needs governed bounds/projection

Do not create a metadata view for every temporary investigation.

K. Direct writes

Use direct writes for one known content instance.

Supported patterns:

* add with absent precondition 
* upsert with absent or exact revision 
* patch with exact revision 
* replace with exact revision 
* remove with exact revision 
* abstract reverse patch with exact revision

Best practice:

1. Read current content when necessary. 
2. Retain its revision. 
3. Compute the intended change. 
4. Send the smallest valid mutation. 
5. Supply exact revision. 
6. Handle stale conflict explicitly. 
7. Use the returned revision.

Never:

* omit preconditions 
* turn a stale patch into a blind upsert 
* overwrite the full record when a small patch is enough 
* modify immutable envelope fields 
* modify discriminator in place 
* edit Mongo documents directly

L. Correct read-modify-write loop

Provide executable examples:

GET content → revision 4 
compute change 
PATCH with expected revision 4 
success → revision 5

Conflict example:

GET content → revision 4 
another client writes → revision 5 
PATCH expecting 4 → stale conflict 
refetch revision 5 
reconcile intent 
PATCH expecting 5

Clients must not automatically overwrite the newer state.

Document safe automated conflict strategies:

* abort and report 
* refetch and recompute 
* merge only known independent fields 
* route to workflow/operator decision

M. Ad-hoc writes

Define acceptable ad-hoc writing:

* one-off patch through memorix-service 
* explicit scope 
* exact content address 
* exact revision 
* validated payload 
* correlation/request ID 
* clear operator evidence

Acceptable examples:

* correct one work-item title 
* archive one content instance 
* update one workflow sibling 
* patch one reversible People property

Not acceptable:

* direct Mongo shell mutation 
* update-many over a collection 
* manually writing links 
* bypassing directory registration 
* rewriting content without revision 
* copying related payload 
* changing metadata during a running job

For repeated or large operations, create a pipeline rather than an ad-hoc mutation script.

N. List-driven writes

Document the risks of:

list page → immediately update each result → request next page

If writes change the active sort/filter fields, items may move between pages.

Preferred patterns:

1. Capture stable input addresses and revisions into a DataRef. 
2. Process that captured set through a pipeline. 
3. Track per-item success/failure. 
4. Retry failed items only.

For a small bounded ad-hoc operation:

1. List and capture all addresses/revisions first. 
2. Stop pagination. 
3. Review the bounded set. 
4. Apply exact-revision writes. 
5. Report stale conflicts individually.

Do not mutate the active list while relying on its cursor unless the API explicitly guarantees safety for that operation.

O. Batch operations

Show all actual supported options:

* batch get 
* batch add/upsert/patch/remove if exposed 
* pipeline-based batch 
* asynchronous operation 
* export job

For each explain:

* limits 
* ordering 
* per-item preconditions 
* partial success 
* atomicity 
* retry behavior 
* idempotency 
* returned revisions

Best practice:

* small known set → batch request 
* large/long-running set → pipeline 
* full export → asynchronous artifact 
* cross-record business operation → pipeline/workflow 
* global atomicity → unsupported unless an explicit backend capability says otherwise

P. Pipelines as the preferred large-operation mechanism

Use pipelines when work is:

* repeated 
* scheduled 
* long-running 
* multi-step 
* large batch 
* failure-prone 
* dependent on captured context 
* relationship-producing 
* service-calling 
* requiring retry/resume/audit

Explain:

* one durable run ledger 
* step attempts 
* at-least-once execution 
* idempotent mutation ports 
* DataRef/artifacts 
* partial-success ledger 
* retry failed step only 
* captured input revisions/context 
* scheduled and on-demand share the same runtime

Do not build a second batch engine inside a client.

Q. Memory as the preferred ingestion mechanism

Use Memory when data comes from an external source.

Preferred:

source → Memory → raw V2 → downstream pipeline

Not:

connector → snapshot collection directly

Cover:

* scheduled knowledge pulls 
* on-demand context pulls 
* source cursor 
* exact raw payload 
* dedup 
* TTL/discard 
* quarantine 
* failure followed by successful later pull 
* credentialRef 
* read-only source interaction

R. Relationship creation

Runtime clients have these options:

Preferred:

* define relationship metadata 
* run discovery/materialization 
* verify/rebuild explicitly

Provider relationship-shaped input:

* land it raw 
* metadata maps provider identifiers 
* relationship engine resolves recordIds 
* materialize four-field links

Clients may:

* inspect definitions 
* trigger discovery where exposed 
* trigger verify 
* trigger one-definition rebuild 
* query/traverse links

Clients may not:

* insert arbitrary links 
* copy associated target data 
* create unresolved/invented recordIds 
* store relationship evidence on links

S. Workflow writes

Workflow is ordinary sibling content.

Best:

* exact workflow read 
* patch/replace with revision 
* explicit composition for subject context 
* pipeline/workflow operation for repeated transitions

Ad-hoc:

* one revision-safe workflow correction

Forbidden:

* workflow-specific direct collection writes 
* flattening workflow into snapshot 
* workflow service with separate persistence semantics

T. Analysis, decision and discovery content

Document:

* discriminator required/default rules 
* multiple instances per subject 
* exact addressing 
* independent revisions 
* list by discriminator 
* no in-place discriminator change 
* outputs from AI/services are still ordinary V2 content

Best:

* pipeline produces validated typed instance 
* client reads exact type or lists instances

Ad-hoc:

* revision-safe correction of one existing instance if product rules allow

U. Intelligence proposals

Clients may:

* request profiling 
* inspect evidence 
* review proposals 
* export metadata drafts 
* compare with installed metadata

Clients may not:

* treat proposals as live metadata 
* auto-install AI output 
* allow AI to write records/links 
* bypass insufficient-evidence outcomes

The explicit metadata install/publish operation is separate.

V. Current versus captured reads

Current runtime read:

* returns current content/revision 
* relationship expansion loads current target content

Captured execution context:

* stores exact content/revisions used by a run 
* remains unchanged when current content changes 
* belongs in operational artifacts

Choose:

| Need | Use |
| ----- | ----- |
| Current application display | Current read/expansion |
| Reproducible job retry | Captured context |
| Audit of what a job saw | Run artifact |
| Current related record | Relationship expansion |

Do not pin revisions on relationship links.

W. Interactive versus background access

Interactive clients:

* small pages 
* low fan-out 
* fast bounded expansions 
* clear loading/errors 
* current data

Background clients:

* durable run 
* DataRef 
* checkpoint/resume 
* retries 
* captured context 
* larger but bounded pages

Do not run an export-sized scan inside an interactive HTTP request.

X. Ad-hoc investigation cookbook

Include recipes for:

1. Find a work item by external identifier. 
2. List active work-item snapshots. 
3. Inspect every analysis for WI-100. 
4. Compose WI-100 snapshot/workflow/decisions. 
5. List People across employees and contractors. 
6. Find People related to WI-100. 
7. Find relationships whose target has a current property. 
8. Inspect unresolved links. 
9. Inspect a failed pipeline run. 
10. Inspect Memory quarantine. 
11. Compare current content with captured job input. 
12. Preview an intelligence proposal.

Every recipe must be bounded and read-only unless explicitly labeled as a write.

Y. Ad-hoc correction cookbook

Include safe one-off writes:

1. Patch one concrete property. 
2. Patch one abstract reversible property. 
3. Correct one workflow sibling. 
4. Archive one content instance. 
5. Remove and recreate an instance whose discriminator must change. 
6. Retry one failed pipeline step. 
7. Rebuild one relationship definition.

Each recipe must show:

* pre-read 
* exact revision/precondition 
* request 
* response 
* conflict behavior 
* audit/correlation identifier

Z. Large-data cookbook

Include:

* paginated processing 
* captured-address DataRef 
* pipeline batch 
* partial-success retry 
* asynchronous export 
* artifact retrieval 
* restart/resume

Explain when a simple script becomes unsafe and should become a pipeline.

AA. Performance-aware choices

Create a comparison table:

| Pattern | Latency | Scale | Consistency | Best use |
| ----- | ----- | ----- | ----- | ----- |
| Exact get | Lowest | One instance | Current | Known address |
| List page | Low | Bounded set | Cursor contract | Discovery |
| Composition | Moderate | One subject | Current siblings | Subject detail |
| Abstract union | Moderate | Bounded cross-collection | Metadata-dependent | Semantic lists |
| Relationship expansion | Fan-out dependent | Bounded | Current targets | Related context |
| Batch | Moderate | Small known set | Per-item | Client batch |
| Pipeline | Async | Large/complex | Captured/ledgered | Production processing |
| Export artifact | Async | Very large | Export contract | Reporting/archive |

Document real configured limits from the accepted API.

AB. Caching choices

Recommend:

* cache effective metadata by checksum 
* cache immutable captured artifacts according to retention 
* carefully cache current records using revision/ETag where supported 
* treat expanded relationships as current views that may become stale 
* do not cache cursors as permanent identities 
* do not share scoped artifacts across orgs 
* invalidate/update local cache after successful writes

AC. Retry choices

Document per-pattern retry:

| Operation | Retry rule |
| ----- | ----- |
| Exact read | Retry transient failures |
| List page | Retry same cursor/query |
| Add absent | Check whether creation succeeded before repeating |
| Patch revision | Never retry after stale without refetch |
| Pipeline start | Use idempotency/run identity |
| Failed step | Retry failed step |
| Memory pull | Resume committed cursor |
| Relationship materialization | Idempotent rerun |
| Artifact get | Retry transient; not wrong-org/not-found |
| Export | Resume/inspect operation |

AD. Observability

Every client pattern should show:

* correlation/request ID 
* run ID where async 
* step/attempt ID 
* recordId/content address 
* expected/result revision 
* sourceId/pullId where Memory 
* relationshipDefinitionId where relationship operation 
* artifact reference where applicable

Do not log:

* credentials 
* unrestricted raw payloads 
* sensitive provider data unnecessarily 
* Mongo connection details

AE. “Best / acceptable / avoid / forbidden” catalog

For every operation classify implementations:

* Best/recommended 
* Supported 
* Acceptable ad-hoc 
* Avoid for repeated/large work 
* Forbidden

Examples:

| Goal | Best | Ad-hoc acceptable | Forbidden |
| ----- | ----- | ----- | ----- |
| Update one record | PATCH \+ revision | Operator script through API | Mongo update |
| Update 10,000 records | Pipeline | None | Client update-many |
| Find current related data | Expansion | Bounded two-query investigation | Copy payload |
| Import external data | Memory | Controlled source test | Direct snapshot insert |
| Reusable filtered screen | Metadata view | Temporary bounded query | Hardcoded DB query |
| Create links | Relationship engine | Dry-run/verify | Manual insert |
| Read People | Abstract list | Concrete union client-side only for diagnosis | People collection |

AF. Anti-pattern catalog

Explain why these are wrong:

* direct Mongo access 
* one client per old API 
* unbounded `listAll` 
* decoding cursors 
* list-and-mutate active sort fields 
* blind upsert after stale revision 
* client-side organization-wide joins 
* abstract records 
* copied associated payloads 
* relationship sibling documents 
* writing raw source data directly as snapshots 
* pipeline logic embedded in UI 
* AI proposal auto-install 
* agentIds used as record visibility filters 
* treating operational artifacts as subject content 
* storing current expansion as historical job evidence

AG. Complete client examples

Provide executable:

* TypeScript generated SDK 
* curl 
* service-to-service example 
* agent runtime example 
* operator script 
* pipeline step

Use only:

* orgId: fieldstone 
* agentIds: \["opx"\] 
* work items, employees, contractors, procedures and activity events

Every example must run against the G10-accepted service in CI.

AH. Decision tree

Include:

Do you know the exact content address? 
├─ Yes → exact read 
└─ No → bounded list/query

Do you need several content types for the same subject? 
├─ Yes → composition 
└─ No → keep exact content read

Do you need another subject? 
├─ Existing semantic link → relationship traversal/expansion 
├─ Investigating a possible link → bounded ad-hoc query 
└─ Repeated meaningful join → relationship metadata \+ discovery

Is the write one small known instance? 
├─ Yes → revision-safe direct write 
└─ No → batch/pipeline

Does data come from an external source? 
└─ Memory → raw first

Is the work large, repeatable, scheduled or retryable? 
└─ Pipeline

Is this a one-off investigation? 
└─ Bounded ad-hoc API query, never direct Mongo

AI. Source-of-truth rule

Every pattern must cite:

* public route 
* SDK method 
* request/response schema 
* canonical implementation 
* test 
* accepted gate

Label each pattern as:

* recommended 
* supported 
* acceptable ad-hoc 
* discouraged 
* forbidden

This is the document runtime developers will probably use most often because it explains not just what the APIs can do, but which option they should choose for real work.

