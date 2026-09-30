# memorix — knowledge index

Package: `@x12i/memorix-docs`
Version: `1.3.0`
Updated: `2026-08-12T19:00:41.550Z`
Platform: `@x12i/docify-export@1.7.0`

## How to choose

- **Concept (What is…)** — what it is and why it exists (topic hub)
- **Guide (How to…)** — bounded task procedure linked from a concept
- **Scenario** — state + evidence → which path
- **Use case** — end-to-end outcome
- **Tutorial** — learn by doing
- **Decision** — options and recommended default
- **Example** — verified snippet for a topic cluster
- **Glossary** — short term definition
- **Reference / API** — exact technical detail

## Manifest and search

- `agent-manifest.json`
- `SEARCH.json`
- `GRAPH.json` — authored product knowledge graph (not a code map)
- `GRAPH_REPORT.md` — hubs, orphans, incomplete topic clusters

## Concepts (What is…)

- `org-agent-scope` — **Organization and agent scope** — Scope selects which organization and agent context reads and writes apply to. — [concepts/org-agent-scope.md](concepts/org-agent-scope.md)
- `agents-inheritance` — **Agents and inheritance** — Child agents inherit definitions; Studio shows the effective result. — [concepts/agents-inheritance.md](concepts/agents-inheritance.md)
- `sources-and-memory` — **Sources and Memory** — Sources feed Memory; Memory holds durable product records. — [concepts/sources-and-memory.md](concepts/sources-and-memory.md)
- `object-content-category` — **Object type, content type, and data category** — Identity, payload shape, and category are separate axes. — [concepts/object-content-category.md](concepts/object-content-category.md)
- `explicit-metadata-installation` — **Explicit metadata validation and installation** — Validation does not install; installation requires confirmation. — [concepts/explicit-metadata-installation.md](concepts/explicit-metadata-installation.md)
- `pack-versioning` — **Pack versioning (save version ≠ install)** — Magit-backed org pack snapshots and install lineage — not subject-data revisions. — [concepts/pack-versioning.md](concepts/pack-versioning.md)
- `effective-metadata` — **Effective metadata** — The resolved definitions after inheritance and installation. — [concepts/effective-metadata.md](concepts/effective-metadata.md)
- `abstracts-bindings` — **Abstracts and bindings** — An abstract is a virtual union projected through bindings — not stored rows. — [concepts/abstracts-bindings.md](concepts/abstracts-bindings.md)
- `people-union` — **People union** — People combines employees and contractors through explicit bindings. — [concepts/people-union.md](concepts/people-union.md)
- `mappings-transforms` — **Mappings and transforms** — Mappings describe how source shapes become Memory content. — [concepts/mappings-transforms.md](concepts/mappings-transforms.md)
- `raw-records` — **Raw records** — Raw retains the original payload beside envelope metadata. — [concepts/raw-records.md](concepts/raw-records.md)
- `composition` — **Same-subject composition** — Multiple content instances can belong to one subject when composition is explicit. — [concepts/composition.md](concepts/composition.md)
- `relationship-definitions` — **Relationship definitions** — A relationship definition is metadata describing allowed links — not a stored edge on a record. — [concepts/relationship-definitions.md](concepts/relationship-definitions.md)
- `relationship-references` — **Stored relationship references** — Records store relationship references that point at targets under a definition. — [concepts/relationship-references.md](concepts/relationship-references.md)
- `traversal` — **Forward and inverse traversal** — Traversal follows definitions forward or inverse, optionally expanding targets. — [concepts/traversal.md](concepts/traversal.md)
- `resolved-unresolved` — **Resolved and unresolved relationships** — Unresolved targets are retained and shown — not silently dropped. — [concepts/resolved-unresolved.md](concepts/resolved-unresolved.md)
- `record-revisions` — **Record revisions and stale-write conflicts** — Writes carry an expected revision; stale writers cannot overwrite newer data. — [concepts/record-revisions.md](concepts/record-revisions.md)
- `analysis-objects` — **Analysis objects** — Analysis captures evaluated evidence distinct from operational decisions. — [concepts/analysis-objects.md](concepts/analysis-objects.md)
- `decisions-content` — **Decisions** — Decisions record chosen actions distinct from analysis content. — [concepts/decisions-content.md](concepts/decisions-content.md)
- `intelligence-proposals` — **Intelligence proposals** — Intelligence may propose metadata or actions but never auto-installs them. — [concepts/intelligence-proposals.md](concepts/intelligence-proposals.md)

## Guides (How to…)

- `apply-scope` — **Select and apply organization/agent scope** — Set the workspace scope before reading or writing. — [guides/apply-scope.md](guides/apply-scope.md)
- `inspect-effective-metadata` — **Inspect effective metadata before read/write** — Confirm effective definitions before mutating records. — [guides/inspect-effective-metadata.md](guides/inspect-effective-metadata.md)
- `choose-access-method` — **Choose raw, composed, or abstract access** — Pick the fidelity that matches the caller goal. — [guides/choose-access-method.md](guides/choose-access-method.md)
- `first-revision-safe-write` — **Perform a first revision-safe read/write** — Read a record, write with expected revision, verify. — [guides/first-revision-safe-write.md](guides/first-revision-safe-write.md)
- `reload-retry-conflict` — **Reload, compare, and retry after a revision conflict** — Recover safely when a stale write is rejected. — [guides/reload-retry-conflict.md](guides/reload-retry-conflict.md)
- `validate-install-pack` — **Validate and explicitly install a metadata pack** — Validate first, then confirm installation; optionally save a version and verify install lineage. — [guides/validate-install-pack.md](guides/validate-install-pack.md)
- `save-pack-version` — **Save a pack version without installing** — Record an org pack snapshot with a message; confirm live metadata is unchanged. — [guides/save-pack-version.md](guides/save-pack-version.md)
- `stage-proposal` — **Stage an intelligence proposal as a pack version** — Save a Magit version from a proposal draft without changing live metadata; install explicitly afterward. — [guides/stage-proposal.md](guides/stage-proposal.md)
- `compare-pack-versions` — **Compare pack versions** — Diff two Magit commits (or live/HEAD) and review kind/id/field changes before restore or publish. — [guides/compare-pack-versions.md](guides/compare-pack-versions.md)
- `restore-pack-version` — **Restore a previous pack version** — Roll live metadata back to a saved Magit commit with explicit confirm. — [guides/restore-pack-version.md](guides/restore-pack-version.md)
- `publish-pack-release` — **Publish a named pack release set** — Promote one Magit commit to live for one or more agents under a shared release name; failure rolls back applied agents. — [guides/publish-pack-release.md](guides/publish-pack-release.md)
- `define-traverse-relationship` — **Define and traverse a relationship** — Author a definition, store a reference, traverse forward/inverse. — [guides/define-traverse-relationship.md](guides/define-traverse-relationship.md)
- `diagnose-unresolved` — **Diagnose an unresolved relationship target** — Distinguish intentional unresolved from broken targets. — [guides/diagnose-unresolved.md](guides/diagnose-unresolved.md)
- `compose-subject-ui` — **Compose same-subject content for a UI** — Load composition for a subject the UI will render. — [guides/compose-subject-ui.md](guides/compose-subject-ui.md)
- `query-people-abstract` — **Query the People abstract view** — Read employees and contractors through People bindings. — [guides/query-people-abstract.md](guides/query-people-abstract.md)
- `evidence-to-decision` — **Move from evidence to analysis and a decision** — Record analysis, then a distinct decision. — [guides/evidence-to-decision.md](guides/evidence-to-decision.md)
- `inspect-agent-inheritance` — **Inspect agent inheritance and effective definitions** — Confirm parent contributions before relying on local agent files. — [guides/inspect-agent-inheritance.md](guides/inspect-agent-inheritance.md)
- `trace-source-to-memory` — **Trace content from a Source into Memory** — Follow ingest from Source validation into a durable Memory record. — [guides/trace-source-to-memory.md](guides/trace-source-to-memory.md)
- `choose-object-content-category` — **Choose object type, content type, and data category** — Pick the three identity axes without collapsing them. — [guides/choose-object-content-category.md](guides/choose-object-content-category.md)
- `bind-abstract-view` — **Bind an abstract view to underlying content** — Configure abstract bindings so union/projection queries resolve. — [guides/bind-abstract-view.md](guides/bind-abstract-view.md)
- `apply-mapping-transform` — **Apply a mapping transform to content** — Select and run a mapping so payload fields land in the target shape. — [guides/apply-mapping-transform.md](guides/apply-mapping-transform.md)
- `inspect-relationship-reference` — **Inspect a stored relationship reference** — Read a relationship reference and distinguish it from the definition. — [guides/inspect-relationship-reference.md](guides/inspect-relationship-reference.md)
- `review-intelligence-proposal` — **Review an intelligence proposal without auto-install** — Open a proposal, validate impact, and leave install explicit. — [guides/review-intelligence-proposal.md](guides/review-intelligence-proposal.md)

## Scenarios

- `scope-mismatch` — **Scope does not match the intended workspace** — Detected organization/agent scope differs from the task. — [scenarios/scope-mismatch.md](scenarios/scope-mismatch.md)
- `stale-revision-conflict` — **A write returns a stale-revision conflict** — PATCH/PUT rejected because expected revision was stale. — [scenarios/stale-revision-conflict.md](scenarios/stale-revision-conflict.md)
- `unresolved-relationship` — **A relationship target is unresolved** — Traversal returns an unresolved target marker. — [scenarios/unresolved-relationship.md](scenarios/unresolved-relationship.md)
- `pack-valid-not-installed` — **A metadata pack is valid but not installed** — Validation succeeded; runtime still on previous effective metadata. — [scenarios/pack-valid-not-installed.md](scenarios/pack-valid-not-installed.md)
- `save-version-not-install` — **A pack version was saved but not installed** — Save version succeeded; effective metadata is still the previous install. — [scenarios/save-version-not-install.md](scenarios/save-version-not-install.md)
- `magit-unavailable` — **Pack versioning returns MAGIT_UNAVAILABLE** — POST|GET /api/metadata/versions returns 503; install still works without Magit lineage. — [scenarios/magit-unavailable.md](scenarios/magit-unavailable.md)
- `choose-subject-view` — **A caller needs a subject view** — Choose raw, composition, or abstract based on fidelity needs. — [scenarios/choose-subject-view.md](scenarios/choose-subject-view.md)
- `traversal-direction` — **Relationship traversal direction and expansion** — Choose forward/inverse and expanded/unexpanded handling. — [scenarios/traversal-direction.md](scenarios/traversal-direction.md)

## Examples

- `memorix-record-envelope` — **memorix-record/2 envelope** — Show identity, revision, and content envelope fields. — [examples/memorix-record-envelope.md](examples/memorix-record-envelope.md)
- `revision-safe-write` — **Revision-safe write** — Write with expected revision. — [examples/revision-safe-write.md](examples/revision-safe-write.md)
- `revision-conflict-response` — **Revision conflict response and retry** — Show conflict payload and retry input. — [examples/revision-conflict-response.md](examples/revision-conflict-response.md)
- `raw-vs-composed` — **Raw versus composed subject responses** — Compare fidelity of raw and composition. — [examples/raw-vs-composed.md](examples/raw-vs-composed.md)
- `people-abstract-query` — **People abstract query/result** — Demonstrate union projection. — [examples/people-abstract-query.md](examples/people-abstract-query.md)
- `relationship-def-and-ref` — **Relationship definition and stored reference** — Contrast metadata definition with stored ref. — [examples/relationship-def-and-ref.md](examples/relationship-def-and-ref.md)
- `traversal-resolved-unresolved` — **Forward/inverse traversal with resolved and unresolved targets** — Show both target states. — [examples/traversal-resolved-unresolved.md](examples/traversal-resolved-unresolved.md)
- `metadata-pack-install` — **Metadata-pack validation and explicit installation** — Evidence that validate ≠ install. — [examples/metadata-pack-install.md](examples/metadata-pack-install.md)
- `analysis-decision-records` — **Analysis and decision records** — Keep analysis and decision content types distinct. — [examples/analysis-decision-records.md](examples/analysis-decision-records.md)
- `org-agent-scope-selection` — **Scope selection before session work** — Show that org and agent must be chosen before reads/writes. — [examples/org-agent-scope-selection.md](examples/org-agent-scope-selection.md)
- `agent-inheritance-chain` — **Agent parent chain (oldest-first)** — Illustrate inherited definitions resolving into effective metadata. — [examples/agent-inheritance-chain.md](examples/agent-inheritance-chain.md)
- `source-to-memory-flow` — **Source payload becomes Memory record** — Contrast ingest input with durable Memory identity. — [examples/source-to-memory-flow.md](examples/source-to-memory-flow.md)
- `object-content-category-axes` — **Three identity axes on one subject** — Show objectType × contentType × category kept separate. — [examples/object-content-category-axes.md](examples/object-content-category-axes.md)
- `pack-version-save-not-install` — **Save pack version without install** — Evidence that save version does not change effective metadata. — [examples/pack-version-save-not-install.md](examples/pack-version-save-not-install.md)
- `effective-metadata-view` — **Effective metadata view** — Show resolved definitions used at runtime. — [examples/effective-metadata-view.md](examples/effective-metadata-view.md)
- `abstract-binding-config` — **Abstract binding to content types** — Bind source content into an abstract projection. — [examples/abstract-binding-config.md](examples/abstract-binding-config.md)
- `mapping-transform-sample` — **Mapping transform sample** — Map fields from source content shape to target. — [examples/mapping-transform-sample.md](examples/mapping-transform-sample.md)
- `intelligence-proposal-review` — **Intelligence proposal review (no auto-install)** — Show proposal review without changing live metadata. — [examples/intelligence-proposal-review.md](examples/intelligence-proposal-review.md)

## Glossary

- `agent` — **Agent** — An inheritance and configuration unit inside an organization. — [glossary/agent.md](glossary/agent.md)
- `scope` — **Scope** — Selected organization and agent context for reads and writes. — [glossary/scope.md](glossary/scope.md)
- `source` — **Source** — Origin that feeds content into Memory. — [glossary/source.md](glossary/source.md)
- `memory` — **Memory** — Durable store of Memorix records. — [glossary/memory.md](glossary/memory.md)
- `object-type` — **Object type** — Identity kind for a record subject. — [glossary/object-type.md](glossary/object-type.md)
- `content-type` — **Content type** — Shape of a content instance on a subject. — [glossary/content-type.md](glossary/content-type.md)
- `data-category` — **Data category** — Category axis distinct from object and content type. — [glossary/data-category.md](glossary/data-category.md)
- `abstract` — **Abstract** — Virtual projected union over concrete types via bindings. — [glossary/abstract.md](glossary/abstract.md)
- `binding` — **Binding** — Maps concrete members into an abstract. — [glossary/binding.md](glossary/binding.md)
- `effective-metadata` — **Effective metadata** — Resolved definitions after inheritance and installation. — [glossary/effective-metadata.md](glossary/effective-metadata.md)
- `mapping` — **Mapping** — Declared transform from source shape to Memory content. — [glossary/mapping.md](glossary/mapping.md)
- `composition` — **Composition** — Explicit same-subject aggregation of content instances. — [glossary/composition.md](glossary/composition.md)
- `relationship-definition` — **Relationship definition** — Metadata describing an allowed relationship kind. — [glossary/relationship-definition.md](glossary/relationship-definition.md)
- `relationship-reference` — **Relationship reference** — Stored link instance on a record. — [glossary/relationship-reference.md](glossary/relationship-reference.md)
- `traversal` — **Traversal** — Forward or inverse walk of relationship references. — [glossary/traversal.md](glossary/traversal.md)
- `revision` — **Revision** — Optimistic concurrency token on a record. — [glossary/revision.md](glossary/revision.md)
- `analysis` — **Analysis** — Evaluated evidence content distinct from a decision. — [glossary/analysis.md](glossary/analysis.md)
- `decision` — **Decision** — Committed choice recorded separately from analysis. — [glossary/decision.md](glossary/decision.md)
- `intelligence-proposal` — **Intelligence proposal** — Suggested change that never auto-installs. — [glossary/intelligence-proposal.md](glossary/intelligence-proposal.md)
- `pack-version` — **pack version** — Optional Magit-backed org pack snapshot (save version). Distinct from install and from subject-data record revisions. — [glossary/pack-version.md](glossary/pack-version.md)

## Diagrams

- `memorix-central-journey` — **Memorix central product journey** — Conceptual path from scope through metadata, records, relationships, analysis, and decisions. — [diagrams/memorix-central-journey.md](diagrams/memorix-central-journey.md)
- `agent-inheritance` — **Agent inheritance** — Parent and child agents resolve into effective definitions. — [diagrams/agent-inheritance.md](diagrams/agent-inheritance.md)
- `metadata-lifecycle` — **Metadata lifecycle** — Pack → optional save/stage version → validate → explicit install → effective resolution → runtime; proposals stage then install explicitly. — [diagrams/metadata-lifecycle.md](diagrams/metadata-lifecycle.md)
- `record-content-model` — **Record and content model** — Record identity relates to object type, content type, category, raw, snapshots, and composition. — [diagrams/record-content-model.md](diagrams/record-content-model.md)
- `people-union-diagram` — **People abstract union** — Employees and contractors bind into the People abstract projection. — [diagrams/people-union-diagram.md](diagrams/people-union-diagram.md)
- `relationship-traversal` — **Relationship definition to traversal** — Definition versus stored reference; forward/inverse; resolved versus unresolved. — [diagrams/relationship-traversal.md](diagrams/relationship-traversal.md)
- `revision-safe-write` — **Revision-safe write flow** — Load, write with expected revision, success or conflict with reload/retry. — [diagrams/revision-safe-write.md](diagrams/revision-safe-write.md)
- `intelligence-journey` — **Intelligence journey** — Evidence can yield analysis, decision, and proposals that still require explicit install. — [diagrams/intelligence-journey.md](diagrams/intelligence-journey.md)

## Tutorials

- `start-with-sample-data` — **Start Memorix with the sample dataset** — Load the synthetic dataset and confirm scope. — [tutorials/start-with-sample-data.md](tutorials/start-with-sample-data.md)
- `first-revision-safe-record` — **Read and write the first revision-safe record** — Practice expected-revision writes on sample data. — [tutorials/first-revision-safe-record.md](tutorials/first-revision-safe-record.md)
- `compare-views` — **Compare raw, composed, and abstract views** — See fidelity differences on the same subjects. — [tutorials/compare-views.md](tutorials/compare-views.md)
- `relationships-lab` — **Define, store, and traverse relationships** — Hands-on relationship definition and traversal. — [tutorials/relationships-lab.md](tutorials/relationships-lab.md)
- `conflict-lab` — **Recover from a stale revision conflict** — Trigger and recover from a conflict using sample data. — [tutorials/conflict-lab.md](tutorials/conflict-lab.md)
- `install-pack-lab` — **Validate and explicitly install a metadata pack** — Practice validation versus confirmation. — [tutorials/install-pack-lab.md](tutorials/install-pack-lab.md)
- `analysis-decision-lab` — **Move from records to analysis and a decision** — Create analysis then a distinct decision on sample evidence. — [tutorials/analysis-decision-lab.md](tutorials/analysis-decision-lab.md)
- `add-aps-simulation-to-service` — **Add APS simulation to a service or connector** — Declare capabilities.simulation, ship pack.simulation.json assets, and wire Studio simulation mode — always via @x12i/api-simulator, never a private mock server. — [tutorials/add-aps-simulation-to-service.md](tutorials/add-aps-simulation-to-service.md)

## Use cases

- `start-from-zero` — **Start Memorix from zero** — Install docs for your agents, set scope, run the stack, and walk the tutorials to the core loop. — [use-cases/start-from-zero.md](use-cases/start-from-zero.md)
- `orient-platform` — **Orient on Memorix** — Understand surfaces, packages, hard rules, and which ebook to open next. — [use-cases/orient-platform.md](use-cases/orient-platform.md)
- `learn-record-envelope` — **Learn the memorix-record/2 envelope** — Internalize OT/CT, composition, discriminators, and what must not live on the record. — [use-cases/learn-record-envelope.md](use-cases/learn-record-envelope.md)
- `client-first-read-write` — **Product backend first safe read/write** — Call /api/data (or @x12i/memorix-sdk/client Explore helpers) correctly with scope, revision preconditions, and explicit compose. — [use-cases/client-first-read-write.md](use-cases/client-first-read-write.md)
- `choose-access-method` — **Choose the right access method** — Map a task to best / acceptable / forbidden calls using the patterns matrix. — [use-cases/choose-access-method.md](use-cases/choose-access-method.md)
- `lists-cursors-pagination` — **List, filter, and paginate correctly** — Use cursors, pageInfo, and query grammar without inventing offsets. — [use-cases/lists-cursors-pagination.md](use-cases/lists-cursors-pagination.md)
- `compose-for-ui` — **Compose a subject for a UI view** — Use explicit composition instead of N+1 gets for a subject screen. — [use-cases/compose-for-ui.md](use-cases/compose-for-ui.md)
- `abstract-people-list` — **Multi-type abstract list (People)** — List across concrete types via abstracts and reverse-map writes. — [use-cases/abstract-people-list.md](use-cases/abstract-people-list.md)
- `metadata-before-write` — **Discover effective metadata before writing** — Load views/writes from /api/metadata so clients do not invent shapes. — [use-cases/metadata-before-write.md](use-cases/metadata-before-write.md)
- `revision-stale-conflicts` — **Handle revision / stale conflicts** — Patch with revision preconditions and recover when another writer won. — [use-cases/revision-stale-conflicts.md](use-cases/revision-stale-conflicts.md)
- `discriminated-content-writes` — **Write analysis / decision / narrative content** — Use discriminators correctly for sibling content types. — [use-cases/discriminated-content-writes.md](use-cases/discriminated-content-writes.md)
- `memory-hourly-ingest` — **Ingest an external system on a schedule** — Land exact provider payloads in Memory, then map/write via pipeline. — [use-cases/memory-hourly-ingest.md](use-cases/memory-hourly-ingest.md)
- `implement-memorix-connector` — **Implement a Memorix connector** — Author a provider connector with @x12i/memorix-connector-sdk so operators can run one source-level Pull that lands exact raw with safe checkpoints. — [use-cases/implement-memorix-connector.md](use-cases/implement-memorix-connector.md)
- `certify-connector-aps` — **Certify a connector against API Simulator** — Run APS named scenarios via startApsSession and prove pull/push evidence without a live provider estate. — [use-cases/certify-connector-aps.md](use-cases/certify-connector-aps.md)
- `enable-studio-simulation` — **Enable Studio simulation via API Simulator** — Turn simulation on in Studio, advertise capabilities.simulation on connectors, and ship pack APS scenario assets — never a private mock server. — [use-cases/enable-studio-simulation.md](use-cases/enable-studio-simulation.md)
- `operate-connector-source` — **Operate a connector-backed source in Studio** — Configure streams and run Memory Pulls without per-endpoint actions or pasted secrets. — [use-cases/operate-connector-source.md](use-cases/operate-connector-source.md)
- `four-field-links` — **Link subjects with four-field relationships** — Define relationships, expand on read, never store associated* on records. — [use-cases/four-field-links.md](use-cases/four-field-links.md)
- `relationship-rebuild-verify` — **Rebuild and verify relationship links** — Run discover / verify / rebuild / cleanup through the relationship engine. — [use-cases/relationship-rebuild-verify.md](use-cases/relationship-rebuild-verify.md)
- `install-metadata-pack` — **Author and install a metadata pack** — Shape agents/OT/CT/abstracts and install/publish deliberately — never auto. Install is metadata only. — [use-cases/install-metadata-pack.md](use-cases/install-metadata-pack.md)
- `save-and-install-pack-version` — **Save a pack version then install with lineage** — With pack versioning (default-on with durable Mongo; METADATA_MAGIT=0 disables), save or stage a non-live snapshot, install deliberately (optional versionMessage / proposalId), compare/restore/publish release sets, and verify lineage on /raw. Save/stage ≠ install; checksum ≠ magitCommit. — [use-cases/save-and-install-pack-version.md](use-cases/save-and-install-pack-version.md)
- `author-new-agent-pack` — **Author a new agent pack (phased)** — Add a child or domain agent with new object types and optional services — vocabulary first, pipeline last — then install on fresh sandbox*. — [use-cases/author-new-agent-pack.md](use-cases/author-new-agent-pack.md)
- `custom-kind-descriptors` — **Store custom UI kind descriptors** — Use kindDeclarations / extensions for client-owned tabs without a new engine. — [use-cases/custom-kind-descriptors.md](use-cases/custom-kind-descriptors.md)
- `build-callable-service` — **Build a service Memorix pipelines invoke** — Decide you need a service, define it, implement handlers, bind, and invoke from a step. — [use-cases/build-callable-service.md](use-cases/build-callable-service.md)
- `bi-dir-callable-service` — **Build a bi-directional called service** — Declare memorixAccess (explore|checkpoints|raw), receive CapabilityInvocation with HMAC grant, and call back via @x12i/memorix-sdk/client (fromInvokeContext) — Explore / checkpoints / raw / commitPage during internal multi-step work. — [use-cases/bi-dir-callable-service.md](use-cases/bi-dir-callable-service.md)
- `source-checkpoints-reset` — **Inspect and reset source checkpoints** — See per-route pull positions in Studio, reset a checkpoint, and confirm the next pull starts from the beginning. — [use-cases/source-checkpoints-reset.md](use-cases/source-checkpoints-reset.md)
- `http-process-compliance` — **HTTP process compliance (ports / health / live)** — Wire core-service, ports-manager, and api-live-view for any process that binds HTTP. — [use-cases/http-process-compliance.md](use-cases/http-process-compliance.md)
- `author-pipeline-e2e` — **Author and run a pipeline end-to-end** — Define steps, execute under sandbox*, and observe runs/artifacts. — [use-cases/author-pipeline-e2e.md](use-cases/author-pipeline-e2e.md)
- `ai-pipeline-fail-closed` — **AI pipeline steps fail closed** — Add AI steps without silent invention; keep validation and retries honest. — [use-cases/ai-pipeline-fail-closed.md](use-cases/ai-pipeline-fail-closed.md)
- `pipeline-retry-evidence` — **Retry a failed pipeline step with evidence** — Operate failed attempts, retry safely, and keep artifacts for forensics. — [use-cases/pipeline-retry-evidence.md](use-cases/pipeline-retry-evidence.md)
- `embed-studio-host` — **Embed Studio in a host app** — Map scope bar to HTTP headers and embed the sole product UI correctly. — [use-cases/embed-studio-host.md](use-cases/embed-studio-host.md)
- `workflow-sibling-api` — **Work with workflow sibling content via API** — Treat workflow as sibling content under /api/workflow, not a separate product. — [use-cases/workflow-sibling-api.md](use-cases/workflow-sibling-api.md)
- `intelligence-propose-install` — **Intelligence propose → human install** — Profile and propose metadata, then install only via deliberate human action. — [use-cases/intelligence-propose-install.md](use-cases/intelligence-propose-install.md)
- `opx-pack-fixtures` — **Package opx fixtures and acceptance harness** — Build or extend an agent pack with sandbox* acceptance, goldens, and harness commands. — [use-cases/opx-pack-fixtures.md](use-cases/opx-pack-fixtures.md)
- `knowx-claims-review` — **Build KnowX claims with extract → associate pipeline** — Install the knowx agent pack, run ingest-associate, and review NODE/EDGE claims with provenance (no live AI required). — [use-cases/knowx-claims-review.md](use-cases/knowx-claims-review.md)
- `migrate-associated-star` — **Migrate associated* present format to V2** — Reject associated* payloads and migrate envelopes with memorix-format tooling. — [use-cases/migrate-associated-star.md](use-cases/migrate-associated-star.md)
- `troubleshoot-http-matrix` — **Troubleshoot runtime HTTP failures** — Use the failure matrix and escalate packet when stuck. — [use-cases/troubleshoot-http-matrix.md](use-cases/troubleshoot-http-matrix.md)
- `trusted-in-process-embed` — **Embed Memorix engines in a trusted host** — Know when in-process packages are allowed vs remote HTTP-only clients. — [use-cases/trusted-in-process-embed.md](use-cases/trusted-in-process-embed.md)
- `data-journey-evidence` — **Use data-journey matrix and evidence APIs** — Drive Explore/evidence UIs via /api/data-journey without inventing coverage rules. — [use-cases/data-journey-evidence.md](use-cases/data-journey-evidence.md)
- `local-acceptance-sandbox` — **Run local acceptance on sandbox*** — Bring up the stack with opx-pack and prove the opx narrative in an isolated org. — [use-cases/local-acceptance-sandbox.md](use-cases/local-acceptance-sandbox.md)
- `openapi-typed-client` — **Orient on OpenAPI / typed clients** — Find OpenAPI generation workflow and keep clients aligned with the service. — [use-cases/openapi-typed-client.md](use-cases/openapi-typed-client.md)
- `studio-design-types` — **Design object and content types in Studio** — Change product shape in Design without shipping engine code. — [use-cases/studio-design-types.md](use-cases/studio-design-types.md)
- `studio-operate-pipelines` — **Operate pipelines in Studio** — Run, retry, and inspect pipeline health from Operate. — [use-cases/studio-operate-pipelines.md](use-cases/studio-operate-pipelines.md)
- `studio-explore-subject` — **Explore a composed subject in Studio** — Read composition vs relationships visually in Explore. — [use-cases/studio-explore-subject.md](use-cases/studio-explore-subject.md)
- `studio-review-intelligence` — **Review intelligence proposals in Studio** — Accept evidence, reject bad proposals, install only deliberately. — [use-cases/studio-review-intelligence.md](use-cases/studio-review-intelligence.md)
- `studio-stale-conflict-ui` — **Resolve stale conflicts from the UI** — Recognize revision conflicts and recover without losing the other writer’s work blindly. — [use-cases/studio-stale-conflict-ui.md](use-cases/studio-stale-conflict-ui.md)
- `studio-scope-isolation` — **Keep workspaces isolated via the scope bar** — Never mix orgs/workspaces; treat scope as the product boundary. — [use-cases/studio-scope-isolation.md](use-cases/studio-scope-isolation.md)
- `builder-acceptance-opx` — **Acceptance tour on the opx narrative** — Walk WI-100 / employees success path in Studio without API deep-dive. — [use-cases/builder-acceptance-opx.md](use-cases/builder-acceptance-opx.md)
