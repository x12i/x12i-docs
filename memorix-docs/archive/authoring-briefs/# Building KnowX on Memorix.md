**\# Building KnowX on Memorix**

**\#\# A step-by-step implementation guide to a provenance-first, reifiable knowledge graph**

This chapter explains how to build KnowX as a complete solution on top of Memorix. It assumes the Memorix refactoring is finished: metadata, data, Memory, relationships, pipelines, intelligence, the service boundary, and Studio all follow the final contracts described here.

The goal is not merely to draw a graph. The goal is to create a system in which every claim can answer five questions:

1\. What does this knowledge say? 
2\. What other knowledge does it connect? 
3\. Where, exactly, did it come from? 
4\. What is its epistemic standing: fact, assumption, gap, hypothesis, or refuted? 
5\. How certain was the extraction process, independently of that standing?

KnowX starts from one unusual but powerful decision: there is no separate node type and edge type. Every graph object is a \`KnowXEntity\`.

\- A \`KnowXEntity\` with no topological references behaves as a node. 
\- A \`KnowXEntity\` with \`refs.from\` and \`refs.to\` behaves as a directed edge. 
\- A \`KnowXEntity\` with three or more \`refs.members\` behaves as a hyperedge. 
\- Because an edge is itself a \`KnowXEntity\` with its own stable identity, another edge may refer to it. Reification is therefore part of the basic model rather than an add-on.

That model is implemented in Memorix without storing copied related payloads on records. The KnowX entity is an ordinary provenance-bearing content record. The relationship store contains only small, deterministic navigation links. Reads may expand those links to current content, but expansions are virtual and are never persisted inside the source record.

\---

**\#\# 1\. The finished architecture**

The logical path is:

\`\`\`text 
External source 
 ↓ 
Memory pull and immutable source landing 
 ↓ 
Pipeline: parse → extract → validate → score 
 ↓ 
KnowXEntity record written through the Memorix data plane 
 ↓ 
Relationship engine materializes navigation links 
 ↓ 
Runtime reads, composition, traversal, review, and analysis 
\`\`\`

The important separation is between the knowledge assertion and its navigation index.

| Concern | Authoritative representation | 
|---|---| 
| Meaning, label, properties, provenance, epistemic state, temporal state | \`KnowXEntity\` V2 content record | 
| Source bytes | Immutable, content-addressed evidence store | 
| Exact citation | \`SourceRef\` containing source identity, source hash, and precise span | 
| Current binary graph navigation | Four-field relationship link | 
| Confirmation history | Append-only confirmation content instances | 
| Human review assignment/state | Workflow sibling content | 
| Embeddings and other derived output | Discriminated analysis content | 
| Run history, retries, captured inputs | Operational pipeline ledger and artifacts | 
| Expanded related content | Calculated response only |

The four persisted relationship fields remain:

\`\`\`ts 
type RelationshipLink \= { 
 relationshipId: string; 
 relationshipDefinitionId: string; 
 fromRecordId: string; 
 toRecordId: string; 
}; 
\`\`\`

No provenance, evidence, timestamps, copied names, copied properties, workflow state, or payload belongs on that link. Those things belong to the KnowX record, its sibling content, or operational ledgers.

\---

**\#\# 2\. Prerequisites**

**\#\#\# 2.1 Required deployable services**

A production KnowX deployment expects these deployable components:

| Component | Why it is required | 
|---|---| 
| Memorix Service | The single HTTP boundary for metadata, data, relationships, Memory, pipelines, operations, workflow, and intelligence | 
| MongoDB | Stores org-scoped data, the record directory, relationship links, metadata runtime state, and operational ledgers | 
| Immutable object store | Stores source bytes and large pipeline artifacts by content hash | 
| One or more source systems/connectors | Supplies files, API responses, database rows, messages, or events | 
| Pipeline execution capacity | Runs deterministic parsers, optional AI extraction, validation, scoring, persistence, and materialization |

Memorix Studio is strongly recommended for operators but is not required for headless clients. Studio calls only Memorix Service; it does not connect to MongoDB or internal packages directly.

**\#\#\# 2.2 Logical runtime capabilities inside Memorix Service**

These are product capabilities, not separate legacy microservices:

| Capability | Responsibility | 
|---|---| 
| Metadata runtime | Installs and resolves agents, inheritance, object/content types, services, sources, mappings, relationships, pipelines, and schedules | 
| Memory | Pulls read-only material from connectors and lands ordinary raw V2 records | 
| Mapping | Executes source, abstract, and completion mappings using the shared deterministic AST | 
| Data plane | Performs revision-safe writes, concrete reads, composition, abstract union reads, and abstract reverse writes | 
| Relationship engine | Discovers, verifies, materializes, rebuilds, and reads four-field links | 
| Pipeline runtime | Executes durable run graphs with retries, captured context, and DataRefs | 
| Intelligence | Optionally profiles data and proposes metadata; proposals never install themselves |

**\#\#\# 2.3 Evidence-processing services**

The implementation also needs the following logical services. They may run as pipeline steps, worker handlers, or controlled external services:

\- SHA-256 hashing of the exact source bytes. 
\- Anti-virus or sandbox scanning for uploaded files. 
\- Secret detection and redaction policy. 
\- Deterministic parsers for structured inputs and supported grammars. 
\- Optional OCR for scanned documents. 
\- Optional AI extraction behind one approved adapter. 
\- A confidence policy that computes the composite confidence score. 
\- A human review workflow for pending confirmations.

AI is optional. A complete deterministic path must work without model credentials.

**\#\#\# 2.4 Scope used throughout the tutorial**

Use a fresh organization for development and acceptance:

\`\`\`ts 
const scope \= { 
 orgId: "knowx-demo-001", 
 agentIds: \["opx"\], 
}; 
\`\`\`

\`orgId\` selects the entire data universe. \`agentIds\[\]\` selects effective metadata only. Agent selection never hides or authorizes subsets of organization data.

For tests, generate a new \`orgId\` for every run. Never point acceptance tests at an existing organization database.

\---

**\#\# 3\. Final KnowX data model**

**\#\#\# 3.1 The universal entity**

The domain payload stored inside a Memorix V2 record is:

\`\`\`ts 
type EntityKind \= "NODE" | "EDGE" | "HYPEREDGE";

type EpistemicStatus \= 
 | "fact" 
 | "assumption" 
 | "gap" 
 | "hypothesis" 
 | "refuted";

type ConfirmationStatus \= 
 | "auto" 
 | "pending" 
 | "confirmed" 
 | "rejected";

type SourceClass \= 
 | "measured" 
 | "attested" 
 | "derived" 
 | "inferred" 
 | "asserted";

interface KnowXEntityData { 
 type: string; 
 kind: EntityKind; 
 label: string; 
 properties: Record\<string, unknown\>; 
 tags: string\[\]; 
 refs: { 
 from?: string; 
 to?: string; 
 via?: string; 
 members?: string\[\]; 
 context?: string; 
 }; 
 provenance: Provenance; 
 epistemic: EpistemicState; 
 temporal: { 
 validFrom?: string; 
 validUntil?: string; 
 observedAt?: string; 
 }; 
} 
\`\`\`

Memorix owns the storage envelope fields—format, record identity, revision, object type, content type, data category, lifecycle, and write timestamps. KnowX does not duplicate those fields inside \`.data\`.

**\#\#\# 3.2 A necessary citation correction**

If one fact can cite several sources, one provenance-level \`doc\_hash\` is ambiguous. The final format therefore places the hash on every \`SourceRef\` and requires it.

\`\`\`ts 
interface SourceRef { 
 docId: string; 
 docType: 
 | "file\_upload" 
 | "api\_response" 
 | "db\_record" 
 | "web\_url" 
 | "user\_input" 
 | "system\_event"; 
 docHash: string; // required SHA-256 for this exact source 
 span?: SourceSpan; 
 retrievedAt: string; 
}

interface Provenance { 
 sourceClass: SourceClass; 
 sources: \[SourceRef, ...SourceRef\[\]\]; 
 extraction: { 
 method: 
 | "direct\_parse" 
 | "grammar\_parse" 
 | "llm\_extract" 
 | "ocr" 
 | "api\_fetch" 
 | "manual" 
 | "inference"; 
 extractorId: string; 
 confidence: number; 
 rawExcerpt?: string; 
 promptTemplateId?: string; 
 }; 
} 
\`\`\`

This is not optional metadata. A writer must reject a KnowX entity whose \`sources\` array is empty or whose citation does not identify the immutable source bytes.

**\#\#\# 3.3 Exact source spans**

Human-friendly coordinates are useful, but byte coordinates are the strongest way to satisfy the promise “show me the exact bytes that produced this fact.” The final \`SourceSpan\` supports both:

\`\`\`ts 
interface SourceSpan { 
 byteStart?: number; // inclusive offset in the hashed source bytes 
 byteEnd?: number; // exclusive offset in the hashed source bytes 
 page?: number; 
 lineStart?: number; 
 lineEnd?: number; 
 charStart?: number; 
 charEnd?: number; 
 jsonPath?: string; 
 xpath?: string; 
 selector?: string; 
 fieldName?: string; 
 sheet?: string; 
 cell?: string; 
} 
\`\`\`

Rules:

\- \`byteStart\`/\`byteEnd\` refer to the exact blob whose SHA-256 is \`docHash\`. 
\- Byte ranges are half-open: start inclusive, end exclusive. 
\- Lines and pages are one-indexed for human display. 
\- JSONPath, XPath, selectors, field names, and spreadsheet coordinates supplement the byte range; they do not replace the hash. 
\- A citation is immutable after the KnowX entity is accepted. A correction creates a new revision or a new entity and records the lineage.

**\#\#\# 3.4 Epistemic state is not confidence**

\`\`\`ts 
interface EpistemicState { 
 status: EpistemicStatus; 
 confirmation: ConfirmationStatus; 
 confidenceScore: number; 
 lastTransition: { 
 from: EpistemicStatus; 
 to: EpistemicStatus; 
 reason: string; 
 triggeredBy: string; 
 at: string; 
 }; 
} 
\`\`\`

The extractor supplies only \`extraction.confidence\`. The server computes \`confidenceScore\` from policy:

\`\`\`text 
confidenceScore \= extractionConfidence 
 × sourceClassWeight 
 × confirmationFactor 
\`\`\`

The exact weights belong to installed metadata or configuration and must be recorded with the run. Do not hard-code business policy into the record format.

Examples:

\- A deterministic grammar parser may extract a rule with \`0.98\` confidence, while the record remains an \`assumption\` pending review. 
\- An OCR extraction may start with a low score, then become a \`fact\` after a human confirms it. 
\- Confirmation may change the epistemic status and composite score. It never rewrites the original extraction confidence.

\---

**\#\# 4\. Map KnowX onto Memorix records**

**\#\#\# 4.1 Object types**

Create these initial object types:

| Object type | Category | Purpose | 
|---|---|---| 
| \`source-documents\` | knowledge | Immutable evidence descriptors pointing to content-addressed blobs | 
| \`knowx-entities\` | knowledge | The single canonical object type for nodes, edges, and hyperedges |

An existing Memorix product may also let KnowX edges refer directly to existing org records such as employees, files, work items, or events. Because \`recordId\` is organization-wide unique, endpoints do not need copied object types on the link.

If multiple concrete object types must expose the KnowX contract later, bind them to an abstract type named \`KnowXEntity\`. That abstract is metadata only. It never creates an abstract collection or abstract record identity.

**\#\#\# 4.2 Content types**

For \`source-documents\`:

| Content type | Cardinality | Purpose | 
|---|---|---| 
| \`raw\` | singleton | Provider response or uploaded-file descriptor and immutable blob reference |

For \`knowx-entities\`:

| Content type | Cardinality | Purpose | 
|---|---|---| 
| \`snapshots\` | singleton | Current KnowX entity meaning, provenance, epistemic state, and temporal validity | 
| \`confirmations\` | many, discriminated by \`confirmationId\` | Append-only human/system confirmation decisions | 
| \`analysis\` | many, discriminated by \`analysisType\` | Embeddings, scoring explanation, clustering, and other derived output | 
| \`workflow\` | singleton | Current human review assignment and progress |

Confirmations are not an endlessly growing array inside the snapshot. Each decision is an independently addressed sibling content instance. The current snapshot may contain the calculated current epistemic state, while the append-only confirmation siblings preserve the audit trail.

**\#\#\# 4.3 V2 record example**

\`\`\`json 
{ 
 "format": "memorix-record/2", 
 "recordId": "01JKNOWXALICE001", 
 "revision": 1, 
 "objectType": "knowx-entities", 
 "contentType": "snapshots", 
 "dataCategory": "knowledge", 
 "concept": { 
 "title": "Alice Chen", 
 "identifiers": { 
 "primary": { 
 "kind": "knowxEntityId", 
 "value": "01JKNOWXALICE001", 
 "issuer": "knowx" 
 } 
 } 
 }, 
 "data": { 
 "type": "Person", 
 "kind": "NODE", 
 "label": "Alice Chen", 
 "properties": { 
 "department": "Engineering" 
 }, 
 "tags": \["data-owner"\], 
 "refs": {}, 
 "provenance": { 
 "sourceClass": "measured", 
 "sources": \[{ 
 "docId": "src-hr-sync-20260722", 
 "docType": "api\_response", 
 "docHash": "a valid 64-character lowercase SHA-256 value", 
 "span": { "jsonPath": "$.users\[42\]" }, 
 "retrievedAt": "2026-07-22T09:00:00Z" 
 }\], 
 "extraction": { 
 "method": "api\_fetch", 
 "extractorId": "hr-sync-v2", 
 "confidence": 0.99 
 } 
 }, 
 "epistemic": { 
 "status": "fact", 
 "confirmation": "auto", 
 "confidenceScore": 0.99, 
 "lastTransition": { 
 "from": "hypothesis", 
 "to": "fact", 
 "reason": "measured source accepted by installed policy", 
 "triggeredBy": "system", 
 "at": "2026-07-22T09:00:01Z" 
 } 
 }, 
 "temporal": { 
 "observedAt": "2026-07-22T09:00:00Z" 
 } 
 }, 
 "\_system": { 
 "state": "active", 
 "createdAt": "2026-07-22T09:00:01Z", 
 "modifiedAt": "2026-07-22T09:00:01Z" 
 } 
} 
\`\`\`

The placeholder hash in this example must be replaced by a real SHA-256 value before validation.

\---

**\#\# 5\. Create the metadata pack**

Metadata is installed explicitly into the metadata runtime. It must not be synthesized or changed while a run is executing.

**\#\#\# Step 1: define the agent**

Create agent \`ops\`. Agents use ordinary single-parent inheritance:

\`\`\`json 
{ 
 "kind": "agents", 
 "id": "opx", 
 "name": "Operations knowledge model" 
} 
\`\`\`

Do not classify an agent as “base” or “concrete.” A child simply declares \`parentId\` and inherits, exactly like object-oriented inheritance.

**\#\#\# Step 2: define object and content types**

Register \`source-documents\` and \`knowx-entities\`, then define the content profiles described above. Make \`confirmationId\` required for \`confirmations\` and \`analysisType\` required for \`analysis\`.

Defaults are applied and persisted before a discriminated storage key is calculated. A discriminator is immutable for an existing content instance; changing it requires remove plus add.

**\#\#\# Step 3: define relationship semantics**

Create metadata definitions for:

\- Domain relationships such as \`accessed\`, \`owns\`, \`supports-control\`, or \`assigned-to\`. 
\- Structural KnowX relationships: 
 \- \`knowx-edge-from\` 
 \- \`knowx-edge-to\` 
 \- \`knowx-hyperedge-member\` 
\- Second-order relationships: 
 \- \`knowx-derived-from\` 
 \- \`knowx-contradicts\` 
 \- \`knowx-supports\` 
 \- \`knowx-superseded-by\`

Every definition has an ID, name, semantics, abstract endpoints, endpoint paths, and discovery rules. It contains no physical storage fields.

A KnowX binary edge's \`data.type\` must resolve to an installed relationship definition ID or to an explicitly mapped ontology type. Unknown types fail validation or become an intelligence proposal for human review. They are never auto-installed.

**\#\#\# Step 4: define sources and services**

Define the source connection logically in metadata. Credentials are referenced, not embedded:

\`\`\`json 
{ 
 "kind": "sources", 
 "id": "knowx-demo-source", 
 "serviceId": "knowx-demo-connector", 
 "credentialRef": "secret://knowx/demo-source", 
 "mode": "knowledge", 
 "routes": \[ 
 { "id": "documents", "endpoint": "/documents" } 
 \] 
} 
\`\`\`

Define services by capabilities, logical inputs/outputs, and invocation. Do not place secrets, deployment topology, leases, or run state in service metadata.

Recommended service definitions:

| Service ID | Role | 
|---|---| 
| \`knowx-demo-connector\` | Read-only pull from the source | 
| \`knowx-document-processor\` | Hash, scan, store, and describe source bytes | 
| \`knowx-deterministic-extractor\` | Direct, grammar, or structured extraction | 
| \`knowx-ai-extractor\` | Optional unstructured extraction behind an approved adapter | 
| \`knowx-validator\` | Enforces topology, provenance, epistemic, and temporal rules | 
| \`knowx-materializer\` | Produces trusted four-field relationship links |

**\#\#\# Step 5: validate and install**

Use the service boundary:

\`\`\`http 
POST /api/metadata/validate 
X-Memorix-Org-Id: knowx-demo-001 
X-Memorix-Agent-Ids: ops 
Content-Type: application/json

{ "packId": "opx" } 
\`\`\`

Then require an explicit confirmation:

\`\`\`http 
POST /api/metadata/install 
X-Memorix-Org-Id: knowx-demo-001 
X-Memorix-Agent-Ids: ops 
Content-Type: application/json

{ "packId": "opx", "confirm": true } 
\`\`\`

Installation validates the complete pack before mutation. A failed install must not partially modify the runtime metadata store.

\---

**\#\# 6\. Build immutable source storage**

**\#\#\# Step 1: receive bytes without transforming them**

When a source file or response arrives, retain the original bytes exactly. Any normalized markdown, table, JSON, grammar AST, or OCR output is a derived artifact and must not replace the original.

**\#\#\# Step 2: hash before extraction**

Compute:

\`\`\`text 
docHash \= lowercaseHex(SHA-256(originalBytes)) 
\`\`\`

The hash is the content identity of those bytes. Re-uploading identical bytes produces the same hash and can reuse the same blob.

**\#\#\# Step 3: scan and store**

Before making the source available to extractors:

1\. Run anti-virus/sandbox policy. 
2\. Run secret detection. 
3\. Decide whether a redacted derivative is required. 
4\. Put the original or policy-approved immutable blob into object storage. 
5\. Return an opaque storage reference—not a public URL or credential-bearing URI.

**\#\#\# Step 4: write a source document record**

Write \`source-documents/raw\` through the Memorix data writer. Its \`.data\` contains the provider payload or source descriptor, including:

\`\`\`ts 
type SourceDocumentData \= { 
 docType: SourceRef\["docType"\]; 
 filename?: string; 
 mimeType?: string; 
 sizeBytes: number; 
 hashSha256: string; 
 storageRef: string; 
 processing: { 
 normalizedAs?: "markdown" | "table" | "structured\_json" | "grammar\_ast" | "raw"; 
 secretScanned: boolean; 
 avScanned: boolean; 
 redacted: boolean; 
 declaredPurpose?: string; 
 }; 
 uploadedBy: string; 
 uploadedAt: string; 
 scope?: "asset" | "network" | "zone" | "organization"; 
}; 
\`\`\`

The raw provider payload remains inside \`.data\`. Memory's own content hash and pull provenance belong under system provenance, not as replacements for provider-owned fields.

**\#\#\# Step 5: make citations immutable**

Once a KnowX entity cites \`{docId, docHash, span}\`, those fields are frozen. If a source changes, it becomes a different content-addressed source document. Never silently move an old citation to the new bytes.

\---

**\#\# 7\. Build the Memory ingestion path**

Memory is the input collector. It pulls; it does not analyze, create relationships, or write back to the source.

**\#\#\# Connector contract**

A connector must provide:

\- Read-only page retrieval. 
\- Stable source item IDs when the provider has them. 
\- Cursor or checkpoint support when the source supports it. 
\- Provider timestamps and provider-owned hashes without rewriting them. 
\- A failure that is retryable independently of later processing.

**\#\#\# Pull modes**

Use the same collector for both:

\- \`knowledge\`: persistent material intended for reuse and deduplication. 
\- \`context\`: temporary material associated with a unit of work and an expiry policy.

The mode is not the record's data category. Both modes land ordinary V2 raw content in the correct category for the object type.

**\#\#\# Run a pull**

\`\`\`http 
POST /api/memory/pull 
X-Memorix-Org-Id: knowx-demo-001 
X-Memorix-Agent-Ids: ops 
Content-Type: application/json

{ 
 "sourceId": "knowx-demo-source", 
 "mode": "knowledge", 
 "trigger": "on-demand" 
} 
\`\`\`

Expected behavior:

\- Each pull gets a \`pullId\` in the operational ledger. 
\- Unchanged content is deduplicated without incrementing the record revision. 
\- Changed content is written with an exact revision precondition. 
\- Malformed items go to quarantine with a reason and source reference. 
\- A failed page does not erase the last committed checkpoint. 
\- A retry resumes from the last committed cursor. 
\- Memory stops after raw landing.

\---

**\#\# 8\. Implement topology and provenance validation**

Validation must run before the writer reserves an identity whenever possible.

**\#\#\# 8.1 Derive and verify \`kind\`**

\`\`\`ts 
function deriveKind(refs: KnowXEntityData\["refs"\]): EntityKind { 
 const hasBinary \= refs.from \!== undefined || refs.to \!== undefined; 
 const memberCount \= refs.members?.length ?? 0;

 if (memberCount \>= 3) { 
 if (hasBinary) throw new Error("KNOWX\_TOPOLOGY\_MIXED"); 
 return "HYPEREDGE"; 
 }

 if (refs.from \!== undefined && refs.to \!== undefined) { 
 if (memberCount \> 0) throw new Error("KNOWX\_TOPOLOGY\_MIXED"); 
 return "EDGE"; 
 }

 if (hasBinary || memberCount \> 0) { 
 throw new Error("KNOWX\_TOPOLOGY\_INCOMPLETE"); 
 }

 return "NODE"; 
} 
\`\`\`

Store \`kind\` as a convenient descriptor, but reject the record if it disagrees with the derived topology.

Additional rules:

\- \`from\`, \`to\`, \`via\`, \`context\`, and every member are record IDs, not copied objects. 
\- A hyperedge has at least three unique members. 
\- A binary edge requires both \`from\` and \`to\`. 
\- Self-relationships are allowed. 
\- Endpoints may be temporarily unresolved, but the read API must report that explicitly.

**\#\#\# 8.2 Validate provenance**

Reject when:

\- \`sources\` is empty. 
\- A hash is not 64 lowercase hexadecimal characters. 
\- The cited \`docId\` does not resolve to a source document with the same hash. 
\- A byte range is negative, reversed, or outside the blob size. 
\- The extraction confidence is outside \`\[0, 1\]\`. 
\- \`llm\_extract\` lacks the approved extractor identity and prompt-template reference required by policy.

**\#\#\# 8.3 Validate epistemic state**

\- Compute \`confidenceScore\` on the server. 
\- Validate state transitions against installed policy. 
\- Require a reason, actor, and timestamp for every transition. 
\- Never delete a rejected or refuted assertion simply because it is not counted in current analysis. 
\- Confirmation history is append-only.

**\#\#\# 8.4 Validate writes**

\- Creates use an \`absent\` precondition. 
\- Patch, replace, and remove use the exact current revision. 
\- No blind overwrites. 
\- Identity, object type, category, content type, and discriminator are immutable for an existing content instance. 
\- Changing an edge's endpoints creates a new assertion record; it does not mutate the meaning of an already cited edge in place.

\---

**\#\# 9\. Build the extraction pipeline**

Create one durable pipeline such as \`knowx-document-to-graph\`.

**\#\#\# Recommended run graph**

| Step | Input | Output | 
|---|---|---| 
| \`pull\` | Source and cursor | Raw source records plus pull ledger | 
| \`capture-source\` | Raw record reference | Exact revision and immutable DataRef | 
| \`parse\` | Captured source bytes | Structured parse tree and spans | 
| \`extract\` | Parse result | Candidate KnowX entities | 
| \`validate\` | Candidate entities | Valid candidates or quarantine items | 
| \`score\` | Valid candidates \+ installed policy | Composite confidence and initial state | 
| \`write-entities\` | Scored candidates | Revision-safe V2 records | 
| \`materialize-links\` | Accepted EDGE/HYPEREDGE records | Four-field relationship links | 
| \`schedule-review\` | Pending entities | Workflow sibling records |

**\#\#\# Production port rules**

Production mode must receive live Memory, Data, Mapping, Relationship, and durable ledger/artifact ports. Missing or stub ports fail before the run starts. Stubs are allowed only in explicit development mode.

**\#\#\# Captured context**

When a job begins, capture the exact input revisions and source hashes. A retry uses that captured context rather than silently reading newer content.

Small captured values may remain inline. Large values use an artifact DataRef in the operational database/object store. The run ledger records the content hash either way.

**\#\#\# Idempotency**

Use stable candidate identities derived from source identity and extraction coordinates where appropriate. The writer and relationship store remain idempotent:

\- Reprocessing identical source bytes yields the same source document identity. 
\- Re-emitting an identical accepted semantic link yields the same deterministic \`relationshipId\`. 
\- Retrying a failed write step does not rerun already completed upstream steps.

\---

**\#\# 10\. Write nodes, edges, and hyperedges**

**\#\#\# 10.1 Write a node**

A node has empty topological refs:

\`\`\`ts 
const alice: KnowXEntityData \= { 
 type: "Person", 
 kind: "NODE", 
 label: "Alice Chen", 
 properties: { department: "Engineering" }, 
 tags: \["data-owner"\], 
 refs: {}, 
 provenance: aliceProvenance, 
 epistemic: aliceEpistemic, 
 temporal: { observedAt: "2026-07-22T09:00:00Z" }, 
}; 
\`\`\`

Write it through the data client with \`precondition: {kind: "absent"}\`. The record directory reserves the org-wide \`recordId\` and registers \`snapshots\` after the content write succeeds.

**\#\#\# 10.2 Write an edge as a record**

An edge has its own identity:

\`\`\`ts 
const accessAssertionId \= "01JKNOWXACCESS001";

const accessed: KnowXEntityData \= { 
 type: "accessed", 
 kind: "EDGE", 
 label: "Alice Chen accessed the Q3 report", 
 properties: { 
 action: "download", 
 occurredAt: "2026-07-22T08:55:00Z" 
 }, 
 tags: \["high-sensitivity"\], 
 refs: { 
 from: "01JKNOWXALICE001", 
 to: "01JKNOWXREPORT001", 
 context: "01JKNOWXCASE001" 
 }, 
 provenance: accessProvenance, 
 epistemic: accessEpistemic, 
 temporal: { observedAt: "2026-07-22T08:55:00Z" } 
}; 
\`\`\`

The edge record is the evidence-bearing assertion. It is not replaced by the lightweight relationship link.

**\#\#\# 10.3 Materialize navigation links**

For every accepted binary edge record \`E\` connecting \`A\` to \`B\`, the trusted relationship engine may materialize three links:

1\. Semantic navigation: \`A \--\[accessed\]→ B\` 
2\. Structural subject link: \`E \--\[knowx-edge-from\]→ A\` 
3\. Structural object link: \`E \--\[knowx-edge-to\]→ B\`

Why all three?

\- The semantic link makes ordinary \`A → B\` traversal fast. 
\- The structural links make the edge entity itself traversable. 
\- Several evidence-bearing edge assertions can support the same deduplicated semantic link without losing their distinct provenance.

The direct semantic link remains deterministic from definition ID, \`A\`, and \`B\`. The structural links are deterministic from their definitions and the edge assertion's own record ID.

**\#\#\# 10.4 Reify an edge**

Because \`accessAssertionId\` is a real record ID, another edge can use it as an endpoint:

\`\`\`ts 
const triggeredAlert: KnowXEntityData \= { 
 type: "triggered", 
 kind: "EDGE", 
 label: "The access triggered alert 42", 
 properties: {}, 
 tags: \[\], 
 refs: { 
 from: accessAssertionId, 
 to: "01JKNOWXALERT042" 
 }, 
 provenance: alertProvenance, 
 epistemic: alertEpistemic, 
 temporal: { observedAt: "2026-07-22T08:55:02Z" } 
}; 
\`\`\`

No special reification table or edge wrapper is necessary.

**\#\#\# 10.5 Write a hyperedge**

\`\`\`ts 
const approvalMeeting: KnowXEntityData \= { 
 type: "approved-during-review", 
 kind: "HYPEREDGE", 
 label: "Review board approved the control exception", 
 properties: { decision: "approved" }, 
 tags: \[\], 
 refs: { 
 members: \[ 
 "01JKNOWXPERSON001", 
 "01JKNOWXPERSON002", 
 "01JKNOWXEXCEPTION001" 
 \], 
 context: "01JKNOWXMEETING001" 
 }, 
 provenance: meetingProvenance, 
 epistemic: meetingEpistemic, 
 temporal: { observedAt: "2026-07-22T12:00:00Z" } 
}; 
\`\`\`

The binary relationship store does not pretend a hyperedge is a set of unrelated pairwise facts. It materializes \`knowx-hyperedge-member\` links from the hyperedge record to each member. Pairwise semantic links are produced only if an explicit metadata rule says they are valid.

\---

**\#\# 11\. Model confirmation and review**

**\#\#\# Confirmation record**

Use a sibling content instance addressed by \`{recordId, contentType: "confirmations", confirmationId}\`:

\`\`\`json 
{ 
 "confirmationId": "conf-01JKNOWX001", 
 "confirmedBy": "user-123", 
 "confirmedAt": "2026-07-22T13:00:00Z", 
 "role": "reviewer", 
 "decision": "accept", 
 "note": "Confirmed against the signed change record" 
} 
\`\`\`

The service then performs one revision-safe update of the current snapshot's epistemic state, using the installed transition and confidence policy.

**\#\#\# Workflow record**

The workflow sibling may contain:

\`\`\`json 
{ 
 "state": "pending-review", 
 "assignedTo": \["network-reviewers"\], 
 "requiredConfirmations": 1, 
 "completedConfirmations": 0, 
 "dueAt": "2026-07-24T17:00:00Z" 
} 
\`\`\`

Workflow is ordinary sibling content on the same \`recordId\`. It is not embedded under the KnowX snapshot and is not a relationship.

**\#\#\# Suggested state policy**

| Current | Event | Next | 
|---|---|---| 
| \`hypothesis\` | Sufficient evidence, review required | \`assumption\` \+ \`pending\` | 
| \`hypothesis\` | Trusted auto-policy | \`fact\` \+ \`auto\` | 
| \`assumption\` | Human accepts | \`fact\` \+ \`confirmed\` | 
| \`hypothesis\` or \`assumption\` | Human rejects | \`refuted\` \+ \`rejected\` | 
| any active state | Known missing information discovered | Create a separate \`gap\` entity |

Do not turn a fact into a gap by deleting it. A gap is a first-class KnowX entity that states what is not currently known and cites the evidence or process that exposed the missing information.

\---

**\#\# 12\. Implement the meta-graph**

The conceptual KnowX view may expose:

\`\`\`ts 
meta: { 
 derivedFrom?: string\[\]; 
 contradicts?: string\[\]; 
 supports?: string\[\]; 
 supersededBy?: string; 
} 
\`\`\`

In Memorix, those arrays are a virtual read representation. The authoritative facts are ordinary four-field links using the second-order relationship definitions.

Examples:

\- \`claim-B \--\[knowx-derived-from\]→ claim-A\` 
\- \`claim-C \--\[knowx-contradicts\]→ claim-A\` 
\- \`evidence-D \--\[knowx-supports\]→ hypothesis-E\` 
\- \`old-F \--\[knowx-superseded-by\]→ new-G\`

This avoids copied association arrays and gives forward, inverse, pagination, filtering, and current-content expansion through the same relationship engine.

Embeddings also stay out of the canonical snapshot. Store them as \`analysis\` content with a discriminator such as \`analysisType: "embedding:text-3"\`. A new model creates a different analysis instance rather than silently changing the meaning of the entity.

\---

**\#\# 13\. Read KnowX at runtime**

**\#\#\# 13.1 Read one exact content instance**

Use an exact content read when the client knows the record and content type. Default reads do not compose siblings and do not include relationships.

\`\`\`ts 
const result \= await client.data.getContent({ 
 scope, 
 objectType: "knowx-entities", 
 contentType: "snapshots", 
 recordId: accessAssertionId, 
}); 
\`\`\`

**\#\#\# 13.2 Compose one subject**

Composition returns arrays per content type and only for the requested \`recordId\`:

\`\`\`ts 
const subject \= await client.data.composeSubject({ 
 scope, 
 recordId: accessAssertionId, 
}); 
\`\`\`

Expected shape:

\`\`\`json 
{ 
 "recordId": "01JKNOWXACCESS001", 
 "content": { 
 "snapshots": \[{ "recordId": "01JKNOWXACCESS001" }\], 
 "confirmations": \[{ "recordId": "01JKNOWXACCESS001" }\], 
 "analysis": \[\], 
 "workflow": \[{ "recordId": "01JKNOWXACCESS001" }\] 
 } 
} 
\`\`\`

Every returned item must have the requested subject \`recordId\`. Composition never returns another subject and never flattens siblings into the snapshot.

**\#\#\# 13.3 Traverse relationships**

\`\`\`ts 
const page \= await client.relationships.query({ 
 scope, 
 recordId: "01JKNOWXALICE001", 
 direction: "forward", 
 relationshipDefinitionId: "accessed", 
 include: { 
 targetContentTypes: \["snapshots"\] 
 }, 
 page: { limit: 50 } 
}); 
\`\`\`

The response contains a virtual wrapper:

\`\`\`json 
{ 
 "source": { "recordId": "01JKNOWXALICE001" }, 
 "relationships": { 
 "items": \[{ 
 "relationshipId": "deterministic-link-id", 
 "relationshipDefinitionId": "accessed", 
 "fromRecordId": "01JKNOWXALICE001", 
 "toRecordId": "01JKNOWXREPORT001", 
 "traversal": "forward", 
 "targetStatus": "resolved", 
 "target": { "recordId": "01JKNOWXREPORT001" } 
 }\], 
 "pageInfo": { "nextCursor": null } 
 } 
} 
\`\`\`

If the target record is missing, keep the link visible and return \`targetStatus: "unresolved"\`. Never fabricate target content.

**\#\#\# 13.4 Inspect the evidence behind an edge**

To explain a semantic link:

1\. Query inverse structural \`knowx-edge-from\` links from the source entity or query accepted edge assertions by their refs. 
2\. Load each edge assertion snapshot. 
3\. Read its citations. 
4\. Resolve each \`docId\` through the evidence service. 
5\. Verify the blob's SHA-256 equals \`docHash\`. 
6\. Display the exact cited span.

This is how KnowX answers “why does the graph contain this relationship?” without putting evidence on the lightweight navigation link.

\---

**\#\# 14\. Use AI safely and correctly**

AI extraction is optional and untrusted.

**\#\#\# Rules**

\- Deterministic parsing and structural profiling run first. 
\- An AI extractor receives only the source material and context allowed by policy. 
\- Its output is a candidate, never an installed metadata definition or accepted fact by default. 
\- \`llm\_extract\` records \`extractorId\`, extraction confidence, and \`promptTemplateId\`. 
\- The original source citation remains mandatory. 
\- AI cannot manufacture provenance. 
\- AI cannot overcome insufficient evidence for a relationship. 
\- Metadata proposals are review artifacts and never auto-install.

**\#\#\# Recommended output contract**

\`\`\`ts 
type ExtractionCandidate \= { 
 candidateId: string; 
 entity: Omit\<KnowXEntityData, "epistemic"\>; 
 extractionConfidence: number; 
 diagnostics: string\[\]; 
}; 
\`\`\`

The validator and confidence policy—not the model—produce the final epistemic envelope.

\---

**\#\# 15\. Failure and recovery behavior**

| Failure | Required behavior | 
|---|---| 
| Source page fails | Preserve committed cursor; retry from it | 
| One item malformed | Quarantine item; continue allowed items | 
| Parser fails | Fail the step; keep captured source DataRef | 
| Entity validation fails | Do not reserve/write invalid entity; record diagnostics | 
| Entity write succeeds, links fail | Keep entity; retry materialization step only | 
| Directory reservation succeeds, content fails | Keep reserved-empty identity; reconcile later | 
| Relationship materialization reruns | Deterministic IDs make it idempotent | 
| Human write uses stale revision | Reject without mutation; reload and retry | 
| Target is missing | Preserve link and report unresolved | 
| Source bytes change | Create a new source document/hash; never rewrite old citation |

Operational runs, attempts, leases, cursors, failures, and artifacts belong in the operational database. Do not stamp run histories onto KnowX subject records.

\---

**\#\# 16\. End-to-end acceptance test**

Use a fresh org such as \`knowxaccept\<random\>\` with \`agentIds: \["opx"\]\`.

**\#\#\# Fixture**

Prepare:

1\. A source document containing a person record. 
2\. A source document containing a file record. 
3\. An access event connecting the person and file. 
4\. An alert caused by that access edge. 
5\. A three-member review decision for hyperedge behavior.

**\#\#\# Required proofs**

**\#\#\#\# Metadata**

\- The \`ops\` pack validates and installs explicitly. 
\- \`knowx-entities\`, \`source-documents\`, content profiles, and relationship definitions resolve from effective metadata. 
\- No abstract collection is created.

**\#\#\#\# Evidence**

\- Source bytes hash to the stored SHA-256. 
\- Re-uploading identical bytes deduplicates. 
\- A changed byte creates a new hash. 
\- Every KnowX entity has at least one citation. 
\- A cited byte range can be retrieved and verified.

**\#\#\#\# Data**

\- NODE, EDGE, and HYPEREDGE records validate. 
\- Inconsistent \`kind\` is rejected. 
\- Missing provenance is rejected. 
\- Raw provider payload remains unchanged in \`.data\`. 
\- Exact revision preconditions prevent blind writes.

**\#\#\#\# Relationships**

\- The access assertion is a record with its own identity. 
\- Semantic \`Person \--accessed→ File\` navigation works. 
\- Structural links connect the edge record to its subject and object. 
\- A second edge can point to the access edge record. 
\- Hyperedge membership links return all members. 
\- Forward and inverse traversal use the same link. 
\- Missing targets appear unresolved. 
\- No copied related payload or \`associated\*\` root is stored.

**\#\#\#\# Epistemic workflow**

\- High extraction confidence can remain an assumption. 
\- A human confirmation creates an append-only confirmation content instance. 
\- Confirmation changes current state through one revision-safe snapshot update. 
\- A stale confirmation update is rejected without mutation. 
\- A refuted entity remains readable but is excluded from current-fact analysis.

**\#\#\#\# Pipeline**

\- A controlled failure records the failed step. 
\- Retrying reruns only the failed step. 
\- Captured source revision/hash is reused. 
\- The final run reaches \`succeeded\`. 
\- Large artifacts use durable DataRefs.

**\#\#\#\# Isolation**

\- Only fresh org-prefixed databases are created. 
\- Another org cannot read the records or links. 
\- Adding another agent ID changes metadata resolution only, not data visibility. 
\- The test records exact cleanup targets and removes only those targets.

\---

**\#\# 17\. Production checklist**

**\#\#\# Metadata**

\- \[ \] All KnowX object/content types are registered. 
\- \[ \] Every semantic edge type maps to an approved relationship definition. 
\- \[ \] Structural and second-order relationship definitions are installed. 
\- \[ \] Source, service, mapping, pipeline, and schedule references validate. 
\- \[ \] Production never mutates metadata automatically during a run.

**\#\#\# Evidence**

\- \[ \] Original bytes are retained immutably. 
\- \[ \] SHA-256 is computed before extraction. 
\- \[ \] Each citation carries its own \`docHash\`. 
\- \[ \] Exact byte spans are available when the source format permits them. 
\- \[ \] AV and secret-scan policy runs before extraction. 
\- \[ \] Storage references are opaque and not public credentials.

**\#\#\# Data writes**

\- \[ \] Every KnowX entity has mandatory provenance. 
\- \[ \] \`kind\` matches derived topology. 
\- \[ \] Epistemic status and confidence remain separate. 
\- \[ \] Composite confidence is server-calculated from recorded policy. 
\- \[ \] Writes require absent or exact revision preconditions. 
\- \[ \] Confirmations are append-only content instances. 
\- \[ \] Embeddings live in discriminated analysis content.

**\#\#\# Relationships**

\- \[ \] Only four fields are persisted on links. 
\- \[ \] Edge assertion records retain evidence and epistemic state. 
\- \[ \] Structural links make edge records traversable. 
\- \[ \] Hyperedges use membership links without inventing false pairwise facts. 
\- \[ \] Expansion is virtual and opt-in. 
\- \[ \] Missing targets remain explicitly unresolved.

**\#\#\# Runtime**

\- \[ \] Memorix Service is the only product HTTP boundary. 
\- \[ \] Studio and clients never connect directly to MongoDB. 
\- \[ \] Production rejects missing/stub ports. 
\- \[ \] Durable ledgers and artifacts are configured. 
\- \[ \] AI is optional and cannot install or mutate metadata automatically. 
\- \[ \] No legacy runtime or alternate semantic writer remains enabled.

**\#\#\# Operations**

\- \[ \] Pulls, pipeline runs, attempts, failures, and retries are observable. 
\- \[ \] Quarantine includes source identity and reason. 
\- \[ \] Cursor recovery has been tested. 
\- \[ \] Directory reconciliation has been tested. 
\- \[ \] Relationship verification/rebuild can run by definition. 
\- \[ \] Acceptance runs use fresh isolated organizations.

\---

**\#\# 18\. Common implementation mistakes**

**\#\#\# Mistake 1: creating separate \`Node\` and \`Edge\` record types**

This removes the natural ability to make an edge the endpoint of another edge. Keep one KnowX entity contract and derive graph role from \`refs\`.

**\#\#\# Mistake 2: treating the relationship link as the knowledge assertion**

A four-field link cannot carry provenance, epistemic state, temporal validity, or confirmation history. Keep the edge assertion as a record; use the link for navigation.

**\#\#\# Mistake 3: copying target records into \`associated\*\`**

Copied data becomes stale and creates multiple authorities. Persist IDs in relationship links and expand current target content on read.

**\#\#\# Mistake 4: storing one \`docHash\` for several different source documents**

Every citation needs the hash of its own source. Put \`docHash\` on \`SourceRef\`.

**\#\#\# Mistake 5: treating confidence as truth**

Confidence describes extraction certainty. Epistemic status describes the system's current standing of the knowledge. They must remain independent.

**\#\#\# Mistake 6: mutating citations after a source changes**

The old citation identifies old bytes. Store the changed source under its new hash and create the appropriate new revision/entity and lineage link.

**\#\#\# Mistake 7: storing confirmation history in a mutable array**

Use append-only discriminated confirmation content. Calculate current state separately.

**\#\#\# Mistake 8: flattening subject composition**

Composition returns arrays per content type for exactly one \`recordId\`. It never mixes subjects and never merges sibling roots into the snapshot.

**\#\#\# Mistake 9: auto-installing AI proposals**

Intelligence proposes. Humans or controlled operations validate and explicitly install.

**\#\#\# Mistake 10: testing on an existing organization**

Use a unique org prefix, prove preflight emptiness, and clean up only explicitly recorded databases.

\---

**\#\# 19\. What “done” looks like**

The solution is complete when a runtime client can start with any visible KnowX claim and reliably travel in both directions:

**\#\#\# From knowledge to evidence**

\`\`\`text 
KnowXEntity 
 → provenance.sources\[\] 
 → SourceDocument 
 → immutable blob with matching SHA-256 
 → exact cited bytes/span 
\`\`\`

**\#\#\# From evidence to knowledge**

\`\`\`text 
SourceDocument 
 → pipeline ledger and captured revision 
 → extracted KnowXEntity records 
 → confirmations and epistemic state 
 → materialized relationships 
\`\`\`

**\#\#\# Through the graph**

\`\`\`text 
NODE 
 → semantic relationship link 
 → NODE

EDGE record 
 → structural subject/object links 
 → its endpoint records

EDGE record 
 → becomes endpoint of another EDGE 
 → reification without a special type 
\`\`\`

At that point, KnowX is more than a graph schema. It is a complete knowledge accountability system: every node, edge, hyperedge, contradiction, confirmation, and derived claim is addressable, revision-safe, source-grounded, and explainable.

