# **Building Memorix Services**

It should assume the refactor is finished and explain how to decide whether a service is needed, create it, register it, call it from pipelines, test it, operate it, and handle every supported service role—including data collection, enrichment, relationships, actions, and AI jobs.

Service “types” are capabilities of one service model. They must not become separate service frameworks again.

Use this final-tree request:

Create the complete end-state ebook:

BUILDING MEMORIX SERVICES 
How to Design, Build, Register, Run, Test, and Operate Every Memorix Service Type

Author it from the final accepted system.

Reader-facing content must describe only the completed architecture. Do not expose refactor phases, temporary adapters, legacy package history or unfinished alternatives except in a clearly separated migration appendix.

Audience:

\- service developers 
\- connector developers 
\- pipeline authors 
\- agent-package authors 
\- AI-job developers 
\- operators 
\- platform integrators

The ebook must answer:

\- Do I need a service? 
\- Which service role should I choose? 
\- How do I define its metadata? 
\- How do I implement it? 
\- How is it deployed and bound? 
\- How does a pipeline invoke it? 
\- What may it read or write? 
\- How should it return data? 
\- How do retries and idempotency work? 
\- How are secrets handled? 
\- How are AI jobs different? 
\- How do I test and publish it? 
\- How do I operate and troubleshoot it?

Produce:

1\. BUILDING-MEMORIX-SERVICES.md 
2\. MEMORIX-SERVICE-TYPE-CATALOG.json 
3\. MEMORIX-SERVICE-DEFINITION-REFERENCE.json 
4\. MEMORIX-SERVICE-AUTHORING-CHECKLIST.md 
5\. MEMORIX-SERVICE-TEMPLATES/ 
6\. MEMORIX-SERVICE-EXAMPLES/ 
7\. MEMORIX-SERVICE-CONFORMANCE-SUITE.md 
8\. MEMORIX-AI-JOB-GUIDE.md 
9\. MEMORIX-SERVICE-ERROR-CATALOG.json 
10\. MEMORIX-SERVICE-OPERATIONS-RUNBOOK.md

Every factual claim must cite internally:

\- final service metadata schema 
\- service registry contract 
\- canonical port contract 
\- pipeline runtime contract 
\- Memory contract 
\- data writer/reader contract 
\- relationship engine contract 
\- operational ledger/artifact contract 
\- final service implementation 
\- conformance test

The published prose should remain simple and end-state focused.

PART I — THE SERVICE MENTAL MODEL

1\. What a Memorix service is

Explain:

A Memorix service is a named capability that performs a logical operation for a pipeline or platform workflow.

A service may:

\- pull external data 
\- call an external system 
\- validate material 
\- calculate something 
\- enrich existing subjects 
\- create derived content drafts 
\- produce relationship candidates 
\- analyze information 
\- recommend or produce decisions 
\- generate narratives 
\- complete fields 
\- perform an external action 
\- execute an AI job

A service does not automatically own:

\- orchestration 
\- scheduling 
\- retries 
\- persistence 
\- metadata installation 
\- relationship storage 
\- Mongo access

Those belong to the canonical platform components.

2\. One service model

There is one declarative \`services\` metadata kind.

Service roles such as connector, enrichment, analysis and AI are classifications/capabilities—not different product frameworks.

Every service uses:

\- one logical definition model 
\- one registry 
\- one invocation contract 
\- one pipeline runtime 
\- one run/attempt ledger 
\- one artifact/DataRef model 
\- one scope model

3\. Logical definition versus deployment

Clearly separate:

Service metadata:

\- stable service ID 
\- name 
\- description 
\- capabilities 
\- logical input contract 
\- logical output contract 
\- invocation kind 
\- supported behavior 
\- side-effect classification

Runtime/deployment configuration:

\- endpoint 
\- process/container 
\- handler binding 
\- credentials 
\- network configuration 
\- timeout 
\- concurrency 
\- deployment release/build 
\- scaling configuration

Secrets, endpoints and deployment-specific configuration do not belong in agent metadata.

4\. Scope

Every invocation receives:

\`\`\`ts 
{ 
 orgId: string; 
 agentIds: string\[\]; 
}

Explain:

* orgId selects the complete organization data universe 
* agentIds\[\] selects effective metadata 
* agentIds\[\] does not filter organization data 
* a service must not create its own scope interpretation 
* services must pass the scope unchanged to canonical ports

PART II — DO I NEED A SERVICE?

5. Decision guide

Use a mapping when:

* transformation is deterministic 
* transformation is pure 
* no external I/O is required 
* the shared mapping AST already supports the operation

Use relationship metadata when:

* the task is to connect different recordIds 
* matching can be expressed through deterministic rules/operators

Use composition when:

* content belongs to the same recordId

Use Memory when:

* material must be pulled from an external source 
* external payload must land raw first

Use a pipeline when:

* several operations must be ordered 
* work is scheduled, retryable or multi-step 
* partial success must be tracked

Use a service when:

* custom code is required 
* external I/O is required 
* a remote capability must be invoked 
* computation is too specialized for mapping 
* AI/model execution is needed 
* a reusable external action is needed 
6. Decision tree

Include:

Is it a pure deterministic field transformation? 
├─ Yes → mapping 
└─ No

Is it external source material? 
├─ Yes → source \+ Memory connector 
└─ No

Is it connecting different recordIds? 
├─ Expressible by metadata rules → relationship engine 
├─ Needs custom resolution → resolver service \+ relationship engine 
└─ Same recordId → composition

Is it several ordered/retryable operations? 
├─ Yes → pipeline 
└─ No

Does it require custom computation, I/O or AI? 
└─ Service

7. Things that are not services

Explicitly explain:

* object type 
* content type 
* mapping 
* abstract binding 
* relationship definition 
* schedule 
* pipeline 
* workflow content 
* record writer 
* record reader 
* relationship store 
* artifact store 
* metadata catalog

A service may use these through canonical contracts but must not reimplement them.

PART III — SERVICE DEFINITION

8. Complete service metadata reference

Document every accepted service-definition field:

* field name 
* type 
* requiredness 
* allowed values 
* semantics 
* default 
* validation 
* inheritance behavior 
* example 
* forbidden values

Include:

* `id` 
* `name` 
* `description` 
* capabilities/roles 
* logical input 
* logical output 
* invocation kind 
* operation name 
* side-effect classification 
* idempotency declaration 
* DataRef support 
* error/result contract references

Use exact final schema names rather than guessing.

9. Service identity

Explain:

* stable service ID 
* agent ownership/inheritance 
* child-agent replacement semantics 
* unrelated-agent dedup/conflict 
* service ID is not an endpoint URL 
* service metadata has no mutable runtime state 
* deployment build/version belongs in run evidence, not service metadata identity 
10. Input contract

Document supported input forms:

* small inline JSON 
* DataRef/artifact 
* concrete record reference 
* abstract projection reference 
* captured context reference 
* source/pull reference 
* relationship definition reference 
* batch reference

Every input should be explicit and schema validated.

Services should prefer references/DataRefs over copying large records into pipeline definitions or ledgers.

11. Output contract

Document:

* inline result 
* artifact/DataRef 
* record draft 
* patch/update plan 
* mapping result 
* validation result 
* relationship candidate result 
* analysis draft 
* decision draft 
* narrative draft 
* external-action receipt 
* diagnostics/metrics 
* retryable/non-retryable error

A service output is not automatically persisted as a subject record. The pipeline decides how to validate and persist it through canonical ports.

12. Side-effect classifications

Document the final classifications, such as:

* pure/read-only 
* external read 
* deterministic computation 
* platform draft producer 
* external action 
* AI/model call

For each state:

* whether retry is safe 
* required idempotency behavior 
* what run evidence is captured 
* whether compensation is possible 
* whether an idempotency key is mandatory

PART IV — IMPLEMENTING A SERVICE

13. Implementation lifecycle

Teach this sequence:

1. Identify the capability. 
2. Confirm it should be a service. 
3. Select its role/capabilities. 
4. Define input/output schemas. 
5. Declare side effects. 
6. Define errors and retry behavior. 
7. Implement the handler. 
8. Use canonical ports. 
9. Add runtime binding. 
10. Add service metadata to the agent pack. 
11. Reference it from a pipeline. 
12. Validate/install metadata. 
13. Run conformance tests. 
14. Deploy. 
15. Execute through the pipeline. 
16. Observe runs/attempts/artifacts. 
17. Invocation context

Document the final invocation context, including exact accepted fields such as:

* scope 
* serviceId 
* pipelineId 
* runId 
* stepId 
* attemptId 
* idempotency key 
* captured input/context references 
* deadline/cancellation signal 
* logger/telemetry context 
* canonical port access

Do not invent fields; extract them from the final runtime.

15. Result contract

Document:

* success 
* partial success 
* retryable failure 
* non-retryable failure 
* cancelled 
* timed out 
* skipped/insufficient input where supported

Every result must be machine-readable. Do not make callers parse error-message text.

16. In-process services

Explain:

* when to use 
* registration 
* handler binding 
* process isolation tradeoffs 
* access to canonical ports 
* testing 
* deployment 
* failure behavior

Use for:

* lightweight deterministic code 
* trusted platform capabilities 
* low-latency internal operations

Do not use it to bypass service contracts.

17. Remote services

Explain:

* logical registry binding 
* endpoint resolution outside metadata 
* request/response contract 
* credentialRef/runtime credentials 
* timeout 
* retry 
* health/readiness 
* correlation IDs 
* idempotency 
* large inputs/outputs via artifacts 
* unavailable-service behavior

The agent pack references a logical service ID, not environment-specific URLs.

18. Production versus development bindings

Production:

* required real implementation 
* missing binding fails before run 
* no fake success 
* no in-memory operational state 
* durable ledgers/artifacts

Development/test:

* explicit stub/recorded adapter 
* opt-in only 
* clearly labeled 
* cannot silently become production default

PART V — SERVICE TYPES, ONE BY ONE

For every service type use the same structure:

* purpose 
* when to use 
* when not to use 
* metadata capabilities 
* input 
* output 
* side effects 
* canonical caller 
* persistence owner 
* retry/idempotency 
* operational evidence 
* fieldstone/opx example 
* implementation template 
* tests 
* anti-patterns 
19. Source/connector service

Purpose:

* read material from an external source for Memory

Rules:

* external direction is read-only 
* scheduled or on-demand pull 
* cursor/pagination support 
* credentialRef only 
* exact provider payload preserved 
* normalized handoff supplies identity/routing 
* every accepted item lands `<objectType>-raw` 
* malformed items quarantine 
* failures do not block later scheduled pulls

It must not:

* write back to the source 
* write snapshots directly 
* enrich or analyze 
* create relationships 
* bypass Memory 
* decorate raw `.data` 
20. External lookup service

Purpose:

* fetch additional information needed for processing an existing subject

Clarify two cases:

External source material:

* preserve and land raw first 
* downstream pipeline relates/enriches explicitly

Transient computational lookup:

* return an operational artifact/result 
* pipeline decides whether it becomes content

It must not silently mutate the subject.

21. Deterministic processing service

Use when custom deterministic code is required but cannot be represented safely by the mapping language.

Examples:

* specialized parser 
* document extraction 
* complex domain calculation 
* registered library operation

Before creating one, confirm the task is not already supported by:

* mapping AST 
* registered transform 
* validation 
* relationship operator 
22. Validation service

Purpose:

* validate material against business or external rules

Output:

* valid/invalid 
* structured issue list 
* affected paths 
* severity/category where supported 
* retry classification

It should not mutate the input.

Schema validation already owned by Memorix should use canonical validators rather than a duplicate service.

23. Normalization service

Purpose:

* convert complex input into a canonical draft when mapping alone is insufficient

Output should be:

* a draft 
* mapping/normalization evidence 
* diagnostics

Persistence is performed later by the writer step.

24. Identity-resolution service

Purpose:

* resolve external identities to existing concrete recordIds when deterministic metadata/mapping alone is insufficient

Output:

* resolved 
* ambiguous 
* unresolved 
* evidence/diagnostics 
* candidate recordIds

It must not:

* invent recordIds silently 
* merge subjects directly 
* mutate the record directory 
* create links directly 
25. Deduplication service

Purpose:

* identify potential duplicate subjects or content

Distinguish:

* exact content dedup owned by Memory/content hashing 
* exact identity enforcement owned by record directory 
* semantic duplicate suggestion from a custom service

Semantic results are candidates/operational evidence until an explicit merge workflow runs.

26. Enrichment service

Purpose:

* generate additional information for an existing subject

Preferred output:

* concrete patch plan 
* derived-content draft 
* enrichment artifact

The pipeline:

1. captures input revision/context; 
2. invokes the service; 
3. validates output; 
4. writes through the canonical writer; 
5. handles stale conflicts.

The service must not directly mutate Mongo or bypass revision handling.

27. Completion service

Purpose:

* fill missing or derived fields

Use mapping for deterministic completion.

Use a service when completion requires:

* external lookup 
* custom computation 
* AI

Output:

* proposed field changes 
* confidence/evidence where relevant 
* target paths

The pipeline validates and applies one revision-safe write.

28. Relationship discovery/resolver service

There is no new “associator service.”

Use a custom resolver service only when relationship discovery cannot be expressed by deterministic relationship metadata/operators.

The service may produce:

* normalized keys 
* candidate source/target pairs 
* resolution diagnostics 
* evidence for the run

Only the relationship engine may:

* create deterministic relationship IDs 
* route links 
* write four-field links 
* verify/rebuild/remove stale links

The service must never:

* write root associated\* 
* copy target payload 
* insert arbitrary link documents 
* store rule evidence on links 
29. Analysis service

Purpose:

* produce analysis content about an existing subject

Input:

* captured concrete/abstract content 
* composition 
* relationship-expanded context 
* artifacts

Output:

* analysis draft 
* required discriminator such as `analysisType` 
* evidence/diagnostics 
* optional DataRef for large results

The pipeline validates and persists the analysis as sibling V2 content using the same recordId.

30. Decision service

Purpose:

* produce a decision/recommendation content draft

Output:

* decision draft 
* discriminator such as `decisionType` 
* rationale/evidence as domain content where appropriate 
* operational provenance separately

Explain the difference between:

* recommendation 
* automated decision 
* external action

A decision record does not itself perform an external action unless a later explicit action step is configured.

31. Discovery service

Purpose:

* produce discovery content about a subject

Output:

* discovery draft 
* discriminator such as `discoveryType`

Do not confuse:

* discovery content sibling 
* relationship discovery 
* source discovery 
* structural intelligence proposals 
32. Narrative service

Purpose:

* generate narrative content or an artifact from current/captured context

It must:

* read through canonical data/relationship expansion 
* capture exact job input for reproducibility 
* return a narrative draft/artifact 
* write through the canonical writer if persistence is requested

It must not restore the old Explorer narrative mutation path.

33. Workflow-action service

Purpose:

* perform a reusable action needed by a workflow/pipeline

The workflow itself remains sibling V2 content. The service performs the action; it does not create separate workflow persistence.

Document:

* workflow input 
* action receipt 
* retries 
* idempotency 
* revision update through canonical writer 
34. External command/action service

Purpose:

* create a deliberate external side effect

Examples:

* send notification 
* create/update a ticket in an external system 
* invoke an approved remote command 
* trigger another platform process

Requirements:

* explicit side-effect declaration 
* idempotency key 
* timeout 
* retry policy 
* duplicate-delivery handling 
* external receipt/reference 
* sanitized operational evidence 
* optional compensation strategy

At-least-once pipeline execution must not cause duplicate external actions.

35. Notification service

Treat notification as an external action subtype.

Document:

* recipients/references 
* template/input 
* idempotency 
* delivery result 
* retryable versus terminal failure 
* sensitive-data handling

Do not store notification delivery state on subject records unless it is explicitly modeled as domain content.

36. Artifact/document service

Purpose:

* process or create large files/artifacts

Use:

* DataRef input/output 
* streaming where supported 
* durable artifact store 
* hashes 
* retention 
* size/type validation

Do not place large binary/base64 values inline in pipeline definitions or run ledgers.

37. Maintenance/verification service

Clarify when maintenance is a canonical platform operation rather than a custom service.

Examples:

* relationship verify/rebuild uses relationship engine 
* directory reconciliation uses data plane 
* metadata validation uses metadata runtime 
* pipeline ledger maintenance uses operational runtime

Create a service only for custom behavior not already owned by these components.

38. Structural-intelligence service

Purpose:

* expose deterministic profiling and proposal generation through the intelligence facade

Rules:

* deterministic evidence first 
* optional AI adapter 
* durable proposal/profile artifacts 
* no automatic metadata install/publish 
* no domain-data mutation 
* no relationship mutation

PART VI — AI JOBS

39. What an AI job is

An AI job is a service invocation whose implementation calls a model through the single accepted AI/model adapter boundary.

AI jobs still use:

* service metadata 
* pipeline steps 
* captured inputs 
* durable run ledger 
* artifact/DataRef 
* structured outputs 
* validation 
* retry rules

AI is never inserted into the deterministic data/relationship runtime.

40. AI job categories

Document each separately:

* extraction 
* classification 
* completion 
* enrichment 
* summarization 
* narrative generation 
* analysis 
* recommendation/decision proposal 
* entity/identity candidate generation 
* relationship-rule candidate generation 
* metadata structural intelligence

For each explain:

* expected input 
* expected structured output 
* persistence destination 
* validation 
* whether human/metadata approval is required 
* whether deterministic fallback exists 
41. AI input construction

Preferred inputs:

* exact captured record revisions 
* selected content types 
* metadata-defined views 
* abstract projections 
* bounded relationship expansion 
* operational artifacts 
* statistical/redacted profiles

Do not:

* send the entire org universe 
* silently use current content on retry 
* include credentials 
* include unrestricted payloads without explicit policy 
* depend on copied associated fields 
42. Prompt/template ownership

Document the final end-state location and schema for:

* prompt/template identity 
* system instruction 
* input schema 
* output schema 
* model capability requirement 
* redaction policy 
* tool/service permissions

Do not store secrets in prompt metadata.

Runtime captures prompt/template fingerprint and implementation/model evidence operationally.

43. Structured AI outputs

AI output must be treated as untrusted.

Pipeline flow:

1. receive raw model response; 
2. store response artifact/hash; 
3. parse structured result; 
4. validate schema; 
5. validate business/metadata constraints; 
6. reject or repair according to explicit policy; 
7. create draft/patch plan; 
8. persist through canonical writer only if allowed.

Never allow a model to emit a Mongo update or arbitrary internal API call directly.

44. AI jobs that write content

For analysis/decision/narrative/completion:

* AI returns draft 
* content discriminator must be resolved 
* writer validates V2 
* exact revision/absent precondition applies 
* stale conflicts are handled normally 
* repeated delivery is idempotent 
* model does not write directly 
45. AI and relationships

AI may:

* suggest relationship definitions/rules 
* produce candidate values/pairs as operational evidence

AI may not:

* write arbitrary links 
* overcome insufficient deterministic evidence automatically 
* copy target data onto records 
* bypass relationship metadata/engine 
46. AI and metadata

AI may produce proposals.

Only explicit human/operator metadata workflow may:

* approve 
* install 
* publish

AI cannot install metadata.

47. Reproducibility

Capture operationally:

* exact input record revisions/content references 
* relationship-expanded context used 
* prompt/template fingerprint 
* model/provider/build identifier where available 
* service deployment/build identifier 
* request hash 
* response hash 
* output artifact 
* parser/validator result 
* retry/attempt identity

Do not store this provenance on relationship links.

48. Air-gapped and recorded execution

Document:

* runtime without AI credentials 
* optional AI step failure/skip policies 
* recorded response adapter for tests 
* deterministic replay 
* no fake production AI fallback 
* production fails clearly when a required AI binding is absent 
49. AI retry and idempotency

Explain:

* model call may be repeated 
* output may differ across attempts 
* captured input remains the same 
* each attempt is recorded 
* only one accepted mutation should be applied 
* writer/relationship engine remains idempotent 
* external action must not be repeated accidentally 
50. AI cost and limits

Document final supported runtime controls:

* timeout 
* maximum input/output size 
* artifact thresholds 
* concurrency 
* retry count 
* model capability selection 
* rate limits 
* budget/cost fields if implemented

Label unsupported controls explicitly.

PART VII — PIPELINE INTEGRATION

51. Adding a service to a pipeline

Show:

1. install service metadata; 
2. resolve effective service definition; 
3. ensure production registry binding; 
4. add pipeline step; 
5. connect step input/output; 
6. choose inline/DataRef; 
7. configure retry/timeout; 
8. add mutation step separately; 
9. validate pipeline; 
10. run. 
11. Service steps versus mutation steps

Teach the preferred split:

read/capture 
→ invoke service 
→ validate result 
→ write record or relationship

Avoid a service that performs computation and hidden persistence in one opaque call.

External-action services are the exception because the side effect is their declared purpose.

53. Partial batches

Document:

* per-item input 
* per-item success/failure 
* output artifact 
* retry only failed items 
* no false global atomicity 
* explicit atomic mode only where supported 
54. Service retries

Create a matrix by service type:

* pure calculation 
* external read 
* enrichment draft 
* AI call 
* external action 
* relationship candidate 
* artifact processing

Explain when the same invocation can safely be repeated.

PART VIII — DATA ACCESS RULES

55. Reading Memorix data

Services read through canonical data ports:

* exact content 
* bounded list/query 
* composition 
* abstract view 
* relationship expansion 
* captured context

No direct Mongo.

56. Writing Memorix data

Services normally return drafts/plans.

Canonical pipeline mutation steps use:

* writer add/upsert/patch/replace/remove 
* abstract reverse patch 
* relationship engine materialization

Every write retains revision/precondition behavior.

57. External payload rule

Clarify:

* provider/source material → Memory raw first 
* provider-owned payload preserved exactly under `.data` 
* generated computational output → artifact or derived-content draft 
* external enrichment response that is source material must not be disguised as an internally generated snapshot 
58. Same subject versus different subject 
* same recordId → sibling content/composition 
* different recordIds → relationship 
* service must not create duplicate subjects merely to attach generated content

PART IX — SECURITY, SECRETS, AND RELIABILITY

59. Credential references

Service metadata contains `credentialRef`, never secret values.

Runtime resolves credentials outside Catalox and never places them in:

* metadata 
* records 
* run evidence 
* artifacts 
* errors 
* logs 
* client responses 
60. Input/output validation

Cover:

* schema validation 
* maximum sizes 
* path safety 
* content types 
* artifact type/hash 
* scope validation 
* unknown fields 
* structured error codes 
61. Timeouts and cancellation

Document:

* deadline propagation 
* cancellation signal 
* cleanup 
* remote cancellation limitations 
* cancelled attempt status 
* external-side-effect uncertainty 
62. Idempotency

For every service declare:

* idempotency supported? 
* idempotency key shape 
* duplicate behavior 
* result reuse 
* side-effect receipt handling 
63. Error model

Catalog:

* configuration error 
* missing binding 
* invalid input 
* validation failure 
* dependency unavailable 
* timeout 
* retryable external failure 
* terminal external failure 
* partial batch failure 
* invalid output 
* artifact error 
* stale write after service 
* ambiguous identity 
* insufficient evidence 
* AI parse/validation failure

Each error needs:

* code 
* retryable? 
* safe operator/client action 
* evidence fields 
* sanitization rules

PART X — TESTING

64. Service test pyramid

Require:

* metadata/schema test 
* pure unit test 
* contract test 
* registry binding test 
* pipeline invocation test 
* retry/idempotency test 
* artifact test 
* production missing-binding test 
* fieldstone/opx integration test 
* credential/evidence scan 
65. Recorded dependency tests

Use recorded adapters for:

* remote services 
* external APIs 
* AI responses

Recorded adapters are explicit test/dev tools, never silent production defaults.

66. Service conformance suite

Every service must pass:

* definition validation 
* input validation 
* output validation 
* scope propagation 
* no-secret evidence 
* timeout 
* cancellation 
* retry classification 
* idempotency declaration 
* inline/DataRef limits 
* production registry resolution 
* no direct Mongo import 
* no hidden writer/store access 
* structured errors 
67. Type-specific conformance

Add specialized suites for:

* connectors 
* external actions 
* enrichment 
* relationships 
* AI 
* artifact processing 
* batches

PART XI — DEPLOYMENT AND OPERATIONS

68. Registering deployment bindings

Document:

* logical service ID 
* in-process handler or remote endpoint binding 
* environment configuration 
* credential resolution 
* health/readiness 
* timeout/concurrency 
* build identity 
* production validation 
69. Startup behavior

Production fails when:

* required service binding missing 
* handler is a dev stub 
* durable ledger/artifact store missing 
* credentialRef cannot resolve for required operation 
* contract incompatible 
* invalid configuration 
70. Observability

Every invocation should expose:

* serviceId 
* pipeline/run/step/attempt IDs 
* scope 
* duration 
* result status 
* retry classification 
* input/output artifact refs 
* external receipt where applicable 
* deployment/build identity 
* model evidence for AI calls

Do not log unrestricted payloads or credentials.

71. Operating services

Show how to:

* find an invocation 
* inspect input/output references 
* inspect failure 
* retry a step 
* resume a run 
* inspect partial batch 
* inspect external receipt 
* compare captured versus current data 
* diagnose missing binding 
* diagnose invalid output 
72. Updating a service

Explain end-state procedure:

* update logical contract only when behavior/schema changes 
* update implementation/binding 
* run compatibility/conformance tests 
* update affected pipeline definitions 
* validate agent packs 
* install deliberately before new runs 
* existing running jobs use captured definitions/context according to final runtime contract

Do not add metadata-version machinery that the platform does not support.

73. Retiring a service

Procedure:

1. inventory pipeline/source references; 
2. replace consumers; 
3. disable new use; 
4. keep required historical run artifacts; 
5. remove metadata definition deliberately; 
6. remove runtime binding; 
7. verify no production references; 
8. delete implementation.

PART XII — COMPLETE FIELDSTONE/OPS TUTORIALS

Use only non-cyber examples.

74. Build a procedure source connector 
* pull paginated procedures 
* land exact raw 
* deduplicate 
* resume cursor 
* quarantine malformed items 
75. Build a work-item enrichment service 
* read work item 
* call external lookup 
* return patch plan 
* apply exact-revision write 
76. Build a People relationship resolver 
* employees and contractors as People union 
* produce candidates 
* relationship engine writes links 
* verify/rebuild 
77. Build a work-item analysis service 
* capture snapshot/workflow/relationships 
* produce `analysisType` 
* persist sibling analysis 
78. Build a decision service 
* consume captured analysis 
* produce `decisionType` 
* persist decision content 
79. Build a narrative AI service 
* capture exact context 
* invoke recorded/live adapter 
* validate output 
* store artifact or narrative content 
* replay with captured input 
80. Build an external action service 
* receive approved work-item action 
* use idempotency key 
* record external receipt 
* retry safely 
81. Build a structural-intelligence service invocation 
* profile fixture data 
* produce People proposal 
* review evidence 
* explicitly install metadata separately

PART XIII — REFERENCE

82. Complete service-type comparison

Create a table containing:

* role 
* reads external? 
* writes external? 
* returns draft? 
* uses AI? 
* direct Memorix mutation allowed? 
* retry model 
* idempotency requirement 
* persistence owner 
* example 
83. Service-definition field reference 
84. Invocation/result type reference 
85. Error-code catalog 
86. Capability catalog 
87. Pipeline-step integration reference 
88. Production-readiness checklist 
89. Service-author checklist 
90. Operator checklist 
91. Troubleshooting decision tree 
92. Glossary

AUTHORING REQUIREMENTS

* Assume the final completed architecture. 
* Do not mention phases or pending work in reader-facing chapters. 
* Use one service model throughout. 
* Use `fieldstone`, `opx`, `project-opx`, employees, contractors, work items, procedures and activity events. 
* Avoid cyber examples. 
* Clearly distinguish metadata, implementation, deployment and execution state. 
* Clearly distinguish draft production from canonical persistence. 
* Clearly distinguish composition from relationships. 
* Clearly distinguish deterministic runtime from optional AI. 
* Every code example must compile/run against the final accepted contracts. 
* Every JSON example must validate. 
* Include complete TypeScript templates and curl/SDK examples where applicable. 
* Validate the ebook’s examples in CI against the final accepted tree.

The key theme should be:

\> Services perform capabilities. Pipelines orchestrate them. Canonical ports persist their results. Metadata describes them. Deployment binds them. Operational ledgers explain what happened.

