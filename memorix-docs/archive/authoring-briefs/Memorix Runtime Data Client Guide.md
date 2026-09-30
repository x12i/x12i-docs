# **Memorix Runtime Data Client Guide**

Its purpose is not to explain the internal format implementation. It teaches applications, services, agents, scripts, and SDK users how to safely read and write Memorix data at runtime.

The key distinction:

* **Memorix Format for Dummies:** What a Memorix record means. 
* **Runtime Data Client Guide:** How a client discovers, reads, writes, composes, queries, and handles failures through Memorix Service.

This guide should be generated after G10 is accepted because G10 freezes the HTTP/OpenAPI boundary.

Use this collection request:

Create the canonical Memorix Runtime Data Client documentation bundle from the G10-accepted tree.

Audience:

\- application developers 
\- connector/service developers 
\- agent runtime developers 
\- SDK maintainers 
\- scripts and automation clients 
\- internal services that read/write Memorix through the supported service boundary

This is client-facing runtime documentation.

Do not document direct Mongo access, internal adapters or obsolete package APIs as supported client behavior.

Authoritative runtime boundary:

\- memorix-service 
\- its accepted OpenAPI contract 
\- orgId \+ agentIds\[\] scope 
\- @x12i/memorix-data behavior behind the service 
\- accepted metadata, relationship, Memory and pipeline contracts where exposed to clients

Produce:

1\. MEMORIX-RUNTIME-DATA-CLIENT-GUIDE.md 
2\. MEMORIX-RUNTIME-DATA-CLIENT-REFERENCE.json 
3\. MEMORIX-RUNTIME-ERROR-CATALOG.json 
4\. MEMORIX-RUNTIME-EXAMPLES.json 
5\. MEMORIX-RUNTIME-CLIENT-CHECKLIST.md 
6\. MEMORIX-RUNTIME-CONFORMANCE-TESTS.md 
7\. Generated/accepted OpenAPI file 
8\. SDK-generation and compatibility notes

Every documented behavior must cite:

\- OpenAPI operation ID 
\- request/response schema 
\- implementation handler 
\- underlying canonical package operation 
\- contract test 
\- accepted gate/decision

Detect contradictions rather than choosing silently.

A. Client mental model

Explain:

\- Clients work with subjects and content instances. 
\- \`recordId\` identifies the subject. 
\- \`objectType\` identifies its concrete type. 
\- \`contentType\` identifies the kind of content. 
\- A discriminator may identify one of several content instances. 
\- Revision belongs to one content instance. 
\- Same-recordId siblings use composition. 
\- Different recordIds use relationships. 
\- Abstracts are projections over concrete records. 
\- Clients never work with abstract records or abstract collections. 
\- Expanded relationships are virtual current views. 
\- Operational runs/artifacts are separate from domain content.

B. Connection and scope

Document the exact supported client configuration:

\`\`\`ts 
{ 
 baseUrl: string; 
 orgId: string; 
 agentIds: string\[\]; 
}

Explain:

* exactly one orgId 
* one or more unique agentIds 
* canonical agent ordering 
* orgId selects the entire organization data universe 
* agentIds\[\] selects effective metadata only 
* agentIds\[\] never filters organization data 
* there is no singular agentId in new APIs 
* deployment authentication is separate from Memorix data/metadata scope 
* clients must not infer record-level authorization from agent selection

Document where scope is supplied:

* headers 
* query parameters 
* body 
* SDK client configuration

There must be one canonical rule, not different scope behavior per route.

C. Metadata discovery for runtime clients

Before constructing reads/writes, clients need to discover:

* effective object types 
* content types 
* data categories 
* content discriminator metadata 
* required/default discriminator 
* property/schema information 
* lifecycle rules 
* abstract types 
* abstract bindings 
* views 
* relationship definitions 
* mapping/write capabilities

Document:

* raw versus effective metadata 
* inheritance provenance 
* multi-agent conflicts 
* metadata fingerprint/checksum 
* metadata validation errors 
* caching and cache invalidation rules 
* what clients may safely cache during one running operation

Clients should not hardcode internal Mongo collection names.

D. Exact content reads

Document how to retrieve:

* singleton content 
* discriminated content 
* one subject/content instance 
* missing content 
* reserved-but-empty subject 
* raw content 
* snapshot content 
* workflow 
* context 
* analysis 
* decision 
* discovery

Specify request fields:

* recordId 
* objectType where required 
* contentType 
* discriminator value where applicable 
* requested projection/view 
* scope

Specify response fields:

* format 
* recordId 
* revision 
* objectType 
* contentType 
* dataCategory 
* discriminator 
* concept 
* data 
* system fields 
* request/correlation ID

Explain that exact reads do not automatically compose siblings or expand relationships.

E. Listing and querying

Document the safe query grammar:

* allowed field paths 
* operators 
* filters 
* sorting 
* sort direction 
* stable tie-breaker 
* limit 
* opaque cursor 
* next-page behavior 
* empty page behavior 
* cursor expiry/version behavior if applicable

Explain:

* cursors are opaque 
* clients must not decode or modify cursors 
* cursors are bound to the original query/sort/shape 
* changing the query requires starting pagination again 
* raw Mongo operators are rejected 
* Mongo injection is never supported 
* unbounded scans are rejected where applicable

Include examples for:

* list snapshots 
* filter by `data.status` 
* sort by modified time 
* paginate analyses 
* list a specific discriminator 
* invalid cursor mismatch

F. Explicit composition

Document:

* composition is requested explicitly 
* all siblings share the same recordId 
* response uses arrays per content type 
* singleton content types still appear as arrays in composition 
* siblings are not flattened into one document 
* clients may request selected content types 
* workflow/context/analysis/decisions are included only when selected 
* composition has no relationship definitions

Include:

* snapshot \+ workflow 
* two analyses 
* three decisions 
* missing optional sibling 
* independent revisions

G. Abstract reads

Document:

* get one abstract projection 
* list an abstract union 
* concrete recordId/objectType retained 
* People \= employees ∪ contractors 
* no People collection 
* direct pushdown filters 
* unsupported non-pushdown queries 
* deterministic cross-collection pagination 
* abstract binding/provenance where exposed

Clients must not construct abstract storage paths.

H. Relationship reads

Document:

* default reads contain no relationships 
* explicit relationship include 
* forward traversal 
* inverse traversal 
* by-definition filtering 
* independent relationship pagination 
* selected target content types 
* abstract target projection 
* depth-one default/limit 
* unresolved target 
* related-property filter/sort 
* bounded-query diagnostics

Explain the virtual wrapper:

{ 
 "source": {}, 
 "relationships": { 
 "items": \[\], 
 "pageInfo": {} 
 } 
}

Clarify:

* target content is current at read time 
* target content is never copied onto the source 
* updating the target changes future expansion 
* the stored link remains four fields 
* clients must not persist the expansion as authoritative data

I. Concrete writes

Document every supported write operation:

* add 
* upsert 
* patch 
* replace 
* remove

For every operation specify:

* endpoint/operation ID 
* required scope 
* required content address 
* required precondition 
* immutable fields 
* revision result 
* lifecycle behavior 
* failure atomicity 
* retry behavior

Preconditions:

{ "kind": "absent" }

or:

{ "kind": "revision", "revision": 3 }

Explain:

* add requires absent 
* patch/replace/remove require exact revision 
* upsert requires absent or exact revision 
* blind overwrite is forbidden 
* creation produces revision 1 
* successful update increments revision once 
* stale write performs no mutation

J. Patch language

Document every supported patch operation and path rule.

Include:

* set 
* unset/remove where supported 
* allowed root/bucket paths 
* immutable envelope fields 
* immutable discriminator 
* lifecycle modifications 
* concept/data/system ownership 
* conflicting patch operations 
* invalid or unsafe paths 
* validation after patch

Provide complete valid and invalid examples.

K. Discriminated content writes

Document addressing by:

{ 
 recordId, 
 contentType, 
 discriminatorPath, 
 discriminatorValue 
}

Explain:

* discriminator metadata comes from the content profile 
* default applied before addressing 
* default is persisted 
* missing required discriminator fails before reservation 
* explicit default and omitted-with-default identify the same instance 
* discriminator cannot be changed with patch/replace 
* changing discriminator means remove then add 
* each discriminator instance has an independent revision 
* internal storage key is not a client identifier

Examples:

* two analyses 
* different decision types 
* duplicate discriminator 
* missing required discriminator 
* immutable discriminator failure

L. Abstract writes

Document the supported abstract patch flow:

* abstract type 
* concrete recordId 
* expected concrete revision 
* changes 
* binding resolution 
* generated concrete update plan 
* one concrete mutation

Failures:

* concrete record is not a union member 
* unknown abstract property 
* non-reversible binding 
* multi-target binding 
* conflicting reverse paths 
* stale concrete revision 
* invalid generated path

Clarify that abstract writes never create abstract records.

M. Lifecycle and timestamps

Explain client responsibilities for:

* state 
* createdAt 
* modifiedAt 
* observedAt 
* lifecycle entries 
* provenance

Clarify:

* revision and lifecycle are different 
* clients should not fake server-owned timestamps 
* observedAt may come from the source 
* createdAt/modifiedAt ownership 
* lifecycle transitions 
* provenance ownership 
* operational run history does not belong on subject records

N. Raw data clients and Memory

Explain the preferred source-ingestion path:

* connector client uses Memory 
* every accepted source item lands raw 
* original payload remains under `.data` 
* source identity/routing comes from metadata 
* context and knowledge differ by retention 
* identical knowledge data deduplicates 
* context can expire/discard 
* malformed source items quarantine 
* cursor/checkpoint behavior 
* connector is read-only toward the external source

Direct raw writes, if exposed at all, must follow the same writer/precondition rules and must not bypass Memory source provenance.

O. Relationship mutation boundary

Clearly state:

* ordinary clients cannot manually create arbitrary relationship links 
* relationship creation is metadata-driven through discovery/materialization 
* clients may trigger authorized discover/verify/rebuild operations if exposed 
* rebuild targets one relationship definition 
* metadata changes do not automatically rebuild links 
* no copied associated payload 
* no relationship sibling writes 
* no root associated\* writes

P. Workflow clients

Explain:

* workflow is ordinary sibling content 
* read/write through the data API 
* exact revision required 
* explicit composition when other subject content is needed 
* no separate workflow database semantics 
* workflow UI/API is a specialized view of canonical content operations

Q. Operational clients

Document how clients:

* start pipeline runs 
* inspect runs 
* inspect step attempts 
* retry failed steps 
* resume runs 
* retrieve DataRef/artifacts 
* inspect captured context 
* inspect Memory pulls/quarantine 
* inspect relationship verify/rebuild reports 
* inspect intelligence proposals

Operational artifacts must not be confused with subject records.

R. Error catalog

For every error document:

* code 
* HTTP status 
* operation 
* retryable? 
* safe client response 
* whether a refetch is required 
* whether the request may be repeated unchanged 
* example request/response

At minimum include:

* invalid scope 
* unknown object/content type 
* missing content 
* directory identity conflict 
* missing discriminator 
* immutable discriminator 
* duplicate add 
* stale revision 
* absent-precondition conflict 
* immutable envelope 
* invalid lifecycle 
* validation failure 
* unsafe query 
* cursor mismatch 
* unsupported abstract pushdown 
* abstract non-reversible 
* abstract non-member 
* relationship query unbounded 
* unresolved target 
* missing canonical runtime port 
* artifact not found/wrong org 
* pipeline partial failure 
* malformed Memory item

S. Retry and concurrency guidance

Create an explicit table:

| Failure | Retry unchanged? | Required client action |
| ----- | ----- | ----- |
| Network failure before response | Maybe | Read current state/idempotency result |
| Stale revision | No | Refetch, reconcile, retry with new revision |
| Duplicate add | No | Read existing content |
| Temporary service failure | Yes where operation is idempotent | Preserve request ID/precondition |
| Cursor mismatch | No | Restart query |
| Partial pipeline failure | No full rerun | Retry failed step/run operation |
| Unresolved relationship target | Readable state | Decide whether to retry later |

Do not advise clients to convert exact-revision writes into blind upserts.

T. Idempotency

Document:

* deterministic record/content addressing 
* absent/revision preconditions 
* relationship deterministic IDs 
* Memory content hashes 
* pipeline at-least-once behavior 
* request correlation/idempotency keys if exposed 
* which operations are safe to repeat 
* which require state reconciliation

U. Compatibility and versioning

Document:

* `memorix-record/2` 
* API version 
* OpenAPI version 
* SDK version compatibility 
* supported request content types 
* deprecated routes 
* lightweight associated\* migration compatibility 
* present/V1 migration boundary 
* unknown-field policy 
* feature/capability discovery 
* how breaking changes will be represented

V. Client anti-patterns

Explicitly warn against:

* direct Mongo access 
* using Mongo `_id` as subject identity 
* constructing collection names 
* storing expansion results as authoritative records 
* copying related payloads 
* writing root associated\* 
* writing relationship sibling content 
* creating abstract records 
* flattening composition 
* assuming one revision per subject 
* blind writes 
* changing discriminator in place 
* treating agentIds as data authorization filters 
* placing credentials in data/provenance 
* retrying stale writes unchanged 
* depending on old Explorer/Hippox/associator APIs

W. Examples

Use only `fieldstone` / `opx`.

Provide executable examples for:

* curl 
* TypeScript 
* generated SDK usage

Cover:

1. Configure a client. 
2. Discover effective metadata. 
3. Read a snapshot. 
4. Read discriminated analysis. 
5. List/filter/sort/page. 
6. Compose a subject. 
7. List People. 
8. Patch People.title. 
9. Add a record with absent precondition. 
10. Patch with exact revision. 
11. Handle stale revision. 
12. Read relationships. 
13. Expand a target. 
14. Handle unresolved target. 
15. Run Memory pull. 
16. Run/retry pipeline. 
17. Retrieve artifact. 
18. Edit workflow. 
19. Review intelligence proposal without installing it.

Every example must run against the accepted service in CI.

X. Client conformance suite

Define tests that any official client/SDK must pass:

* scope serialization 
* plural agentIds 
* format-version handling 
* exact/discriminated addressing 
* revision preconditions 
* stale conflict behavior 
* cursor opacity 
* composition shape 
* abstract union identity 
* relationship virtual wrapper 
* unresolved relationship 
* error decoding 
* artifact retrieval 
* no secret logging 
* no direct database assumptions

Generate SDKs only from the accepted OpenAPI contract.

If hand-written SDK conveniences exist, test them against the generated contract and service integration suite.

Y. Source-of-truth rule

For every client-facing claim include:

* OpenAPI path/operation ID 
* schema component 
* runtime handler 
* canonical package call 
* test/evidence 
* accepted gate

If documentation conflicts with OpenAPI or accepted implementation, list it as a contradiction and stop rather than documenting guessed behavior.

Do not write this bundle until G10 is Accepted, because G10 freezes the one supported client service boundary.

That will give you the complete runtime-facing counterpart to the format guide without leaking internal Mongo/package complexity into the client contract.

