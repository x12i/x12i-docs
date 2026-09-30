# **Building Memorix Pipelines**

It should explain the one final pipeline model, every step type one by one, every common pipeline pattern, how to author/run/retry/operate pipelines, and how pipelines use Memory, mappings, services, data, relationships, workflows, intelligence, and AI.

Use this final-tree request:

Create the complete end-state ebook:

BUILDING MEMORIX PIPELINES 
How to Design, Build, Run, Retry, Test, and Operate Every Memorix Pipeline Type

Author it from the final accepted system.

Reader-facing content must describe only the completed architecture. Do not expose refactor phases, legacy “mature/new” pipeline history, compatibility adapters, temporary package boundaries or unfinished alternatives.

Audience:

\- pipeline authors 
\- service developers 
\- agent-package authors 
\- connector developers 
\- AI-job developers 
\- application developers 
\- operators 
\- platform integrators

The ebook must answer:

\- Do I need a pipeline? 
\- How is a pipeline different from a mapping or service? 
\- How do I define a pipeline? 
\- How do I connect steps? 
\- What does every step type do? 
\- How do data and artifacts move between steps? 
\- How do scheduled and on-demand runs work? 
\- How do writes remain idempotent? 
\- How do retries and resume work? 
\- How does partial batch success work? 
\- How are exact input revisions captured? 
\- How do services and AI jobs fit? 
\- How do I test, deploy, observe and troubleshoot a pipeline?

Produce:

1\. BUILDING-MEMORIX-PIPELINES.md 
2\. MEMORIX-PIPELINE-DEFINITION-REFERENCE.json 
3\. MEMORIX-PIPELINE-STEP-CATALOG.json 
4\. MEMORIX-PIPELINE-PATTERN-CATALOG.json 
5\. MEMORIX-PIPELINE-TEMPLATES/ 
6\. MEMORIX-PIPELINE-EXAMPLES/ 
7\. MEMORIX-PIPELINE-AUTHORING-CHECKLIST.md 
8\. MEMORIX-PIPELINE-CONFORMANCE-SUITE.md 
9\. MEMORIX-PIPELINE-ERROR-CATALOG.json 
10\. MEMORIX-PIPELINE-OPERATIONS-RUNBOOK.md 
11\. MEMORIX-PIPELINE-TESTING-GUIDE.md 
12\. MEMORIX-AI-PIPELINE-GUIDE.md

Every factual claim must cite internally:

\- final pipeline metadata schema 
\- final runtime contracts 
\- canonical port registry 
\- service registry 
\- schedule contract 
\- run/step/attempt ledger 
\- artifact/DataRef contract 
\- Memory contract 
\- mapping contract 
\- data writer/reader contract 
\- relationship engine contract 
\- workflow contract 
\- intelligence contract 
\- implementation 
\- test/evidence

Reader-facing chapters should remain simple and end-state focused.

Use:

\- \`agentIds: \["opx"\]\` 
\- a fresh example organization such as \`opx-demo\` 
\- employees 
\- contractors 
\- work items 
\- procedures 
\- activity events

Do not use \`neo\`. Avoid cyber-specific examples.

PART I — THE PIPELINE MENTAL MODEL

1\. What a pipeline is

A Memorix pipeline is a declarative graph of steps executed by one durable runtime.

A pipeline coordinates work such as:

\- pulling external data 
\- persisting raw material 
\- mapping and normalization 
\- validation 
\- identity and deduplication 
\- record writes 
\- relationship discovery/materialization 
\- composition and retrieval 
\- enrichment 
\- analysis 
\- decisions 
\- narratives 
\- workflows 
\- external actions 
\- verification and maintenance

2\. One pipeline model

There is one pipeline model for:

\- ingestion 
\- enrichment 
\- relationships 
\- AI jobs 
\- workflow work 
\- maintenance 
\- scheduled jobs 
\- on-demand jobs 
\- batches

These are pipeline patterns, not separate pipeline engines.

All pipelines use:

\- one definition schema 
\- one service registry 
\- one step taxonomy 
\- one runtime 
\- one schedule model 
\- one run ledger 
\- one retry/resume mechanism 
\- one DataRef/artifact model 
\- one scope model

3\. Pipeline versus mapping versus service

Use a mapping when:

\- transformation is pure 
\- deterministic 
\- no I/O 
\- expressible by the mapping AST

Use a service when:

\- custom computation is required 
\- external I/O is required 
\- AI/model work is required 
\- a reusable external action is needed

Use a pipeline when:

\- operations must be ordered 
\- several components participate 
\- work needs retry/resume 
\- work is scheduled 
\- partial success matters 
\- exact inputs must be captured 
\- operational evidence is required

A pipeline orchestrates mappings, services and canonical ports.

4\. Pipeline versus workflow

A pipeline describes technical execution.

Workflow content describes the subject’s workflow state/process.

A pipeline may:

\- read workflow content 
\- update workflow content through the writer 
\- invoke workflow-related services

But workflow content remains ordinary V2 sibling content.

5\. Pipeline versus Memory

Memory owns pulling external material and raw landing behavior.

A pipeline may trigger Memory and consume its raw results.

It must not recreate connector/cursor/quarantine semantics.

6\. Pipeline versus relationship engine

A pipeline may invoke:

\- relationship discovery 
\- relationship materialization 
\- verify 
\- rebuild

The relationship engine owns:

\- deterministic relationship IDs 
\- candidate/link behavior 
\- storage routing 
\- link writes

The pipeline owns ordering, retries and run evidence.

PART II — PIPELINE DEFINITION

7\. Complete definition reference

Document every final field:

\- field name 
\- type 
\- requiredness 
\- default 
\- validation 
\- semantics 
\- inheritance behavior 
\- example 
\- forbidden combinations

Include exact final schema fields for:

\- pipeline ID 
\- name 
\- description 
\- inputs 
\- outputs 
\- steps 
\- dependencies/edges 
\- conditions 
\- services 
\- schedules 
\- retry policies 
\- timeouts 
\- batch policies 
\- atomicity declarations 
\- artifact policies 
\- tags/capabilities where supported

Do not guess field names; extract them from the final accepted schema.

8\. Pipeline identity

Explain:

\- stable pipeline metadata ID 
\- pipeline definition belongs to an agent 
\- inheritance and child replacement 
\- unrelated-agent conflicts 
\- pipeline ID is not a run ID 
\- pipeline metadata does not contain runtime state 
\- implementation/build/definition fingerprints used by a run belong in operational evidence 
\- metadata has no unnecessary version model

9\. Scope

Every run uses:

\`\`\`ts 
{ 
 orgId: string; 
 agentIds: string\[\]; 
}

Explain:

* orgId selects the complete organization data universe 
* agentIds\[\] selects effective metadata 
* agentIds\[\] does not filter data 
* scope is captured on the run 
* every step receives the same canonical scope 
* steps must not reinterpret scope 
10. Pipeline inputs

Document supported inputs:

* small inline value 
* DataRef/artifact 
* record/content address 
* list/query specification 
* abstract reference 
* relationship reference 
* Memory source/pull reference 
* captured context 
* batch manifest 
* workflow reference 
* external trigger payload

Explain size limits and when inline input becomes an artifact.

11. Pipeline outputs

Document:

* inline result 
* artifact/DataRef 
* record address/revision 
* relationship run result 
* partial batch manifest 
* external action receipt 
* workflow result 
* analysis/decision/narrative references 
* diagnostics

A pipeline output should normally reference stored results rather than copy large payloads into the run ledger.

12. DAG and dependencies

Document the exact final graph rules:

* unique step IDs 
* dependency declaration 
* topological execution 
* fan-out 
* fan-in 
* parallelism 
* conditions 
* skipped steps 
* cycle rejection 
* unreachable steps 
* output-to-input references

If loops are unsupported, say so clearly. Repeated work should use batches, retries, schedules or explicit pipeline design—not hidden graph cycles.

13. Control flow

Document actual support for:

* sequential execution 
* parallel branches 
* conditions 
* fan-out 
* fan-in 
* per-item batch work 
* short-circuit failure 
* continue-on-item-failure 
* optional steps 
* compensation 
* cancellation

Explicitly list unsupported control-flow behavior.

PART III — EXECUTION MODEL

14. Run, step and attempt

Explain:

Pipeline definition 
→ Run 
 → Step 
 → Attempt

* Run: one execution of a pipeline. 
* Step: one node in the definition. 
* Attempt: one execution try for a step.

Retries create attempts; they do not create duplicate logical steps.

15. Run lifecycle

Document exact statuses and transitions, such as:

* queued 
* running 
* partially succeeded 
* failed 
* succeeded 
* cancelled

Use final accepted names.

For every status document:

* meaning 
* allowed transition 
* terminal? 
* retry/resume behavior 
16. Step/attempt lifecycle

Document:

* pending 
* ready 
* running 
* succeeded 
* failed 
* retrying 
* skipped 
* cancelled

Again, use exact accepted values.

17. Durable production runtime

Production requires:

* durable run ledger 
* durable artifact store 
* real canonical ports 
* real service bindings 
* explicit production mode

Production must reject:

* missing ledger 
* missing artifact store 
* required missing ports 
* stub services 
* in-memory fallback 
* unknown step types 
* invalid definitions

Development/test stubs require explicit opt-in.

18. At-least-once execution

Explain:

* a mutating step may be attempted again 
* services and mutation ports must be idempotent 
* a successful external effect may occur before the runtime sees its response 
* retries must not create duplicate records, links or external actions 
19. Idempotency

Document idempotency for:

* Memory pulls 
* raw persistence 
* record writes 
* relationship writes 
* mapping 
* analysis/decision writes 
* external actions 
* AI jobs 
* batch items 
* artifact writes

Every mutating step must explain:

* idempotency key 
* precondition 
* duplicate behavior 
* result lookup 
* retry behavior 
20. Retry

Document:

* maximum attempts 
* retryable errors 
* non-retryable errors 
* delay/backoff 
* timeout interaction 
* manual retry 
* automatic retry 
* retry one failed step 
* retry failed batch items 
* attempt evidence 
21. Resume

Explain:

* runtime process may stop/restart 
* durable ledger determines completed steps 
* succeeded upstream work is not rerun unnecessarily 
* failed/incomplete work resumes 
* captured context is reused 
* artifact references remain stable 
22. Partial success

Document:

* record success \+ relationship failure 
* valid batch items \+ invalid batch items 
* per-item ledger 
* retry failed portion only 
* final run status 
* artifact containing the partial result manifest 
23. Atomicity

Default:

* no global pipeline transaction 
* successful prior steps remain successful 
* partial success is explicit

Atomic batch:

* opt-in only 
* only when the backing port declares support 
* rejected before execution otherwise 
* exact boundary documented

Do not claim cross-service/global atomicity.

24. Cancellation

Document:

* cancelling queued work 
* cancelling active attempts 
* remote-service limitations 
* external side effects already performed 
* final status 
* cleanup 
* artifact retention

PART IV — DATA MOVEMENT

25. Inline values

Use for small values only.

Document:

* byte threshold 
* supported JSON values 
* hashing 
* run/step/attempt association 
* logging/redaction 
26. DataRef and artifacts

Use for:

* large payloads 
* batches 
* profiles 
* model responses 
* documents 
* captured context 
* exports

Document:

* artifactId 
* content hash 
* size 
* media/type information 
* owner org 
* run/step/attempt 
* retention 
* retrieval 
* wrong-org behavior 
* missing/expired behavior 
27. Captured inputs

Before retry-sensitive work, capture:

* exact record revisions 
* selected sibling content 
* abstract projections 
* relationship-expanded content 
* mapping/service definitions where contracted 
* prompt/template fingerprint for AI 
* source/pull references

Current data may later change; retries use the captured context.

28. DataRefs versus record references

Record reference:

* asks for current Memorix content

Captured DataRef:

* asks for the exact artifact captured for the run

Explain when to use each.

29. Batch manifests

Document final batch input/result shapes:

* item ID 
* content address/reference 
* expected revision 
* status 
* attempt 
* output reference 
* error 
* retry eligibility

PART V — STEP TYPES, ONE BY ONE

For every final registered step kind use the same structure:

* purpose 
* input 
* output 
* canonical port/service 
* reads/writes 
* side effects 
* idempotency 
* retry behavior 
* batch behavior 
* configuration 
* fieldstone/opx example 
* errors 
* tests 
* anti-patterns

The known taxonomy below must be reconciled with the final registry. Add any final accepted step kind and explicitly mark removed names.

30. `memory-pull`

Purpose:

* invoke one configured Memory source

Cover:

* scheduled/on-demand trigger 
* context/knowledge mode 
* sourceId 
* workRef 
* cursor 
* pull/run reference 
* quarantine 
* context expiry 
* dedup 
* exact raw payload

Clarify whether final Memory invocation already persists raw or whether `persist-raw` is a separate contracted output. Do not document duplicate persistence.

31. `persist-raw`

If this remains a final distinct step, explain:

* normalized Memory handoff 
* `<objectType>-raw` 
* exact provider `.data` 
* provenance 
* absent/revision behavior 
* dedup hash 
* directory registration

If Memory already owns raw landing end-to-end, explain that this step is internal/removed rather than presenting two ways to persist raw.

32. `map-normalize`

Purpose:

* execute the shared mapping AST

Cover:

* source mapping 
* abstract mapping where used 
* registered transforms 
* no arbitrary JavaScript 
* no I/O 
* deterministic replay 
* mapping errors 
* input/output artifacts 
33. `validate`

Purpose:

* validate data/drafts/contracts

Distinguish:

* V2 format validation 
* metadata validation 
* mapping output validation 
* service output validation 
* domain validation service

Output structured errors, not message-only failures.

34. `identity-dedupe`

Purpose:

* establish or resolve identity safely

Cover:

* recordId 
* external identifiers 
* record directory 
* Memory content hash 
* duplicate identity conflict 
* semantic duplicate candidates 
* no silent merge 
* no invented record IDs 
35. `write-record`

Purpose:

* invoke the canonical writer

Cover:

* add 
* upsert 
* patch 
* replace 
* remove 
* absent/revision preconditions 
* discriminator addressing 
* lifecycle 
* stale conflicts 
* directory behavior 
* idempotency 
* partial batch writes 
36. `relationship-discover`

Purpose:

* compile/evaluate relationship metadata and calculate expected candidates

Cover:

* abstract endpoint union 
* deterministic operators 
* registered resolvers 
* provider raw references 
* bounded discovery plans 
* dry-run 
* diagnostics 
* no link mutation when discovery-only 
37. `relationship-write`

Purpose:

* materialize candidates through the relationship engine

Cover:

* deterministic relationshipId 
* four-field link 
* idempotent writes 
* category routing 
* stale-link removal where operation requires 
* no copied payload 
* no manual arbitrary links 
* partial failure/retry 
38. `compose`

Purpose:

* retrieve selected sibling content for one recordId

Cover:

* selected content types 
* arrays per content type 
* discriminated instances 
* no flattening 
* no relationship definition 
* current versus captured composition 
39. `enrich`

Purpose:

* invoke deterministic or service-based enrichment

Preferred flow:

capture input 
→ service/mapping 
→ validate output 
→ write-record

The enrichment step should not hide uncontrolled persistence.

40. `analyze`

Purpose:

* produce analysis content/artifacts

Cover:

* captured context 
* deterministic or AI service 
* `analysisType` 
* output validation 
* DataRef 
* sibling V2 persistence through writer 
* repeated-run idempotency 
41. `decide`

Purpose:

* produce decision/recommendation content

Cover:

* `decisionType` 
* analysis inputs 
* rationale/evidence 
* distinction between decision and external action 
* validation 
* persistence 
42. `narrative`

Purpose:

* produce narrative content/artifact

Cover:

* current/captured context 
* relationship expansion 
* deterministic/AI service 
* validation 
* content versus artifact 
* no legacy narrative mutation 
43. `workflow`

Purpose:

* read/update workflow sibling content or invoke workflow actions

Cover:

* exact revision 
* composition 
* workflow action service 
* state transition 
* retries 
* no separate workflow persistence model 
44. `verify`

Document exact final uses, which may include:

* relationship verification 
* data/directory verification 
* output verification 
* pipeline postconditions

Do not allow one vague step name to hide unrelated behavior without explicit configuration.

45. Generic service invocation

If the final runtime has a generic service step, document:

* serviceId 
* logical operation 
* inline/DataRef input 
* binding resolution 
* in-process/remote invocation 
* timeout 
* retry 
* output validation 
* side-effect declaration

If service invocation is expressed through behavioral step kinds instead, explain that clearly.

46. External action step

If final taxonomy includes one, document:

* declared side effect 
* idempotency key 
* external receipt 
* duplicate-delivery handling 
* retry uncertainty 
* optional compensation

Do not invent the step if external actions remain service invocations.

47. Intelligence step

If exposed as a final step/service invocation, document:

* deterministic profiling first 
* proposal artifacts 
* optional AI 
* no metadata auto-install 
* no data/link mutation

PART VI — PIPELINE PATTERNS, ONE BY ONE

Pipeline “types” are reusable patterns built with the same runtime.

For each pattern provide:

* graph 
* definition 
* inputs/outputs 
* step sequence 
* idempotency 
* retry behavior 
* operational evidence 
* complete example 
* conformance test 
48. Scheduled knowledge ingestion

memory-pull 
→ raw landing 
→ map-normalize 
→ validate 
→ identity-dedupe 
→ write-record 
→ relationship discovery/write

49. On-demand context pipeline

memory-pull(context) 
→ capture context 
→ work steps 
→ discard/expiry according to Memory policy

50. Raw-only enrichment pipeline

External object remains raw and enriches another existing subject.

It does not automatically become a snapshot/product object.

51. Raw-to-snapshot promotion

Explicitly map/validate/write selected raw material into snapshot content.

Promotion is never automatic merely because raw exists.

52. Record enrichment pipeline

Read current/captured record, invoke enrichment, validate patch/draft, apply exact-revision write.

53. Completion pipeline

Use mapping or service/AI to propose missing fields, validate and write once.

54. Relationship pipeline

Discover and materialize links from installed metadata.

Include:

* union endpoints 
* provider raw relationships 
* verify 
* explicit rebuild 
* stale-link removal 
* relationship-only retry 
55. Analysis pipeline

Capture selected content/relationships, invoke analysis, validate `analysisType`, persist sibling analysis.

56. Decision pipeline

Consume captured analysis/context, produce `decisionType`, validate and persist.

57. Narrative pipeline

Capture context, invoke narrative service/AI, store artifact or sibling narrative.

58. Workflow pipeline

Read workflow sibling, perform steps/actions, update with exact revision.

59. External-action pipeline

Validate prerequisites, invoke idempotent action service, retain receipt, update workflow/domain state separately.

60. AI pipeline

Capture exact inputs, invoke AI service, store raw response artifact/hash, validate structured output, persist through canonical ports.

61. Structural-intelligence pipeline

Profile data, produce proposals, store artifacts, require explicit metadata approval/install outside the proposal step.

62. Verification/maintenance pipeline

Examples:

* relationship verify/rebuild 
* directory reconciliation 
* metadata validation 
* artifact cleanup

Use canonical maintenance ports rather than direct database mutations.

63. Small batch pipeline

Known bounded item manifest with per-item results.

64. Large batch pipeline

DataRef manifest, bounded concurrency, partial success, retry failed items.

65. Export/report pipeline

Paginate internally, produce durable artifact, avoid unbounded HTTP list.

66. Multi-service pipeline

Show several services connected through artifacts with clear persistence boundaries.

67. Scheduled pipeline

Explain schedule metadata, not a separate pipeline definition.

68. On-demand pipeline

Same definition/runtime, different trigger.

PART VII — AUTHORING

69. Pipeline authoring process 
70. Define the business/technical outcome. 
71. Decide whether a pipeline is necessary. 
72. Define inputs/outputs. 
73. Identify mappings and services. 
74. Choose step kinds. 
75. Draw dependencies. 
76. Mark mutation/side-effect steps. 
77. Define idempotency. 
78. Define retries/timeouts. 
79. Define captured context. 
80. Define artifact boundaries. 
81. Define batch/atomicity behavior. 
82. Validate the definition. 
83. Simulate pure steps. 
84. run in isolated development scope. 
85. inspect graph/ledger/artifacts. 
86. install metadata deliberately. 
87. schedule or invoke. 
88. Step design checklist

Every step needs:

* one clear responsibility 
* typed input/output 
* bounded work 
* declared side effects 
* idempotency behavior 
* timeout 
* retry classification 
* useful error codes 
* artifact policy 
* observable result 
71. Graph design

Best practices:

* separate computation from persistence 
* separate relationship discovery from link writes 
* capture inputs before retry-sensitive work 
* use parallelism only for independent branches 
* avoid hidden service-side orchestration 
* use DataRef between large steps 
* keep mutation boundaries obvious 
72. Conditions and optional work

Document:

* supported expression/condition syntax 
* missing input 
* skipped step 
* optional AI 
* fallback service 
* insufficient evidence 
* branch merging 
73. Scheduling

Document final schedule contract:

* pipeline reference 
* cron/interval support 
* timezone 
* enabled state 
* trigger input 
* overlapping-run policy 
* missed-run behavior 
* retry interaction 
* manual invocation 
* schedule history

Use exact final behavior; state unsupported scheduling features.

74. On-demand invocation

Document:

* input 
* scope 
* idempotency/run key 
* returned runId 
* polling/operations 
* cancellation 
* output/artifacts

PART VIII — SERVICES AND REMOTE WORK

75. Service registry integration

Explain:

* pipeline references logical serviceId 
* metadata defines logical contract 
* runtime registry resolves handler/endpoint 
* missing production binding fails 
* stubs require explicit dev mode 
76. In-process service steps 
77. Remote service steps 
78. Timeouts and retries 
79. External actions and receipts 
80. Large service input/output through DataRef

PART IX — AI PIPELINES

81. AI as a service step

AI is optional service execution, not core pipeline intelligence.

82. Captured AI context

Capture exact:

* record revisions 
* composition 
* relationship-expanded context 
* prompt/template fingerprint 
* model/service binding evidence 
83. Structured output validation 
84. AI retry and changing outputs 
85. One accepted mutation despite several model attempts 
86. Recorded-response testing 
87. Air-gapped execution 
88. AI failure/skip/fallback policy 
89. Metadata proposal pipelines

AI never installs metadata directly.

PART X — BATCHES, CONCURRENCY, AND WRITES

90. Per-item batch ledger 
91. Partial success 
92. Bounded concurrency 
93. Backpressure 
94. Rate-limited services 
95. Revision conflicts 
96. Duplicate delivery 
97. Relationship idempotency 
98. External-action idempotency 
99. Atomic batch opt-in 
100. Retry failed items only

PART XI — OPERATIONS

101. Run graph viewer 
102. Run ledger 
103. Step and attempt inspection 
104. Artifact inspection 
105. Failure diagnosis 
106. Manual retry 
107. Resume after restart 
108. Cancellation 
109. Scheduled-run history 
110. Partial-batch inspection 
111. Captured context versus current data 
112. Relationship run diagnostics 
113. Memory pull/quarantine diagnostics 
114. AI request/response artifact evidence 
115. Retention and cleanup

PART XII — ERRORS

Create a complete structured catalog covering:

* invalid pipeline definition 
* unknown step kind 
* graph cycle 
* missing dependency 
* invalid reference 
* missing service 
* missing canonical port 
* missing production ledger/artifact store 
* invalid scope 
* invalid input 
* mapping failure 
* validation failure 
* identity conflict 
* stale revision 
* relationship discovery failure 
* relationship write failure 
* Memory failure 
* cursor/checkpoint failure 
* artifact missing/wrong org 
* timeout 
* cancelled 
* retry exhausted 
* partial batch 
* invalid AI output 
* external action uncertain/failed 
* unsupported atomicity 
* schedule error

For every error include:

* code 
* layer 
* retryable? 
* resulting run/step status 
* safe operator action 
* evidence fields 
* sanitization requirements

PART XIII — TESTING

116. Definition/schema tests 
117. Graph/compiler tests 
118. Pure-step unit tests 
119. Service contract tests 
120. Port wiring tests 
121. Production fail-closed tests 
122. Real Mongo ledger/artifact tests 
123. Retry/resume tests 
124. Process restart tests 
125. Duplicate-delivery tests 
126. Partial-batch tests 
127. Atomicity rejection/support tests 
128. Schedule tests 
129. AI recorded-response tests 
130. Complete opx E2E tests

Every template/example must run in CI against the final system using an isolated fresh organization and `agentIds: ["opx"]`.

PART XIV — COMPLETE OPS TUTORIAL

Create one non-cyber end-to-end tutorial:

1. Define procedure source. 
2. Define connector service. 
3. Define knowledge-ingestion pipeline. 
4. Pull procedures. 
5. Inspect raw. 
6. Promote selected procedure snapshot. 
7. Pull work-item context. 
8. Normalize employee/contractor data. 
9. List People union. 
10. Materialize assignments. 
11. Create work-item/procedure relationship. 
12. Run enrichment. 
13. Produce analysis. 
14. Produce decision. 
15. Generate narrative. 
16. Update workflow. 
17. Trigger controlled relationship failure. 
18. Retry relationship step only. 
19. Restart runtime during another run. 
20. Resume without repeating completed work. 
21. Inspect captured context. 
22. Inspect artifacts. 
23. Inspect final records/links. 
24. Run scheduled invocation. 
25. Run on-demand invocation.

PART XV — REFERENCE

131. Complete definition field catalog 
132. Complete step-kind catalog 
133. Complete pipeline-pattern catalog 
134. Status transition tables 
135. Error catalog 
136. Port/service matrix 
137. Idempotency matrix 
138. Retry matrix 
139. DataRef/artifact reference 
140. Schedule reference 
141. Batch reference 
142. Production-readiness checklist 
143. Author checklist 
144. Operator checklist 
145. Troubleshooting decision tree 
146. Glossary

AUTHORING REQUIREMENTS

* Assume the final completed architecture. 
* Do not mention phases/gates in reader-facing chapters. 
* Never refer to “mature” and “new” pipeline systems. 
* Use one pipeline runtime throughout. 
* Use one service registry. 
* Use one schedule model. 
* Use one run ledger. 
* Use one DataRef/artifact model. 
* Clearly separate computation, persistence and external side effects. 
* Clearly separate same-subject composition from relationships. 
* Clearly separate deterministic runtime from optional AI. 
* Do not show direct Mongo access. 
* Do not use `neo`. 
* Use isolated example organizations and agent `opx`. 
* Every pipeline definition must validate. 
* Every TypeScript example must compile. 
* Every tutorial must execute in CI against the final accepted system.

The central message should be:

\> Pipelines orchestrate the work. Steps declare behavior. Mappings transform. Services compute or act. Canonical ports read and write. Artifacts carry large data. The durable ledger makes execution retryable and understandable.

