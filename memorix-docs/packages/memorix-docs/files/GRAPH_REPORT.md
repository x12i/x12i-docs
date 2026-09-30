# memorix — knowledge graph report

Generated: `2026-08-12T19:00:41.550Z`
Provenance: **authored** (product knowledge only — not a repository / code map)

## Summary

- Nodes: 168
- Edges: 355
- Orphans (degree 0): 32
- Incomplete topic hubs: 0
- Connected communities: 35

## God nodes (most connected)

- `pack-versioning` (concept) — **Pack versioning (save version ≠ install)** — degree 38
- `explicit-metadata-installation` (concept) — **Explicit metadata validation and installation** — degree 34
- `raw-records` (concept) — **Raw records** — degree 23
- `effective-metadata` (concept) — **Effective metadata** — degree 21
- `intelligence-proposals` (concept) — **Intelligence proposals** — degree 18
- `people-union` (concept) — **People union** — degree 17
- `choose-access-method` (guide) — **Choose raw, composed, or abstract access** — degree 15
- `composition` (concept) — **Same-subject composition** — degree 14
- `record-revisions` (concept) — **Record revisions and stale-write conflicts** — degree 14
- `agents-inheritance` (concept) — **Agents and inheritance** — degree 12
- `relationship-definitions` (concept) — **Relationship definitions** — degree 12
- `org-agent-scope` (concept) — **Organization and agent scope** — degree 11

## Incomplete topic hubs

_All concept hubs report complete for gap matrix fields._

## Orphan nodes (no edges)

- `start-with-sample-data` (tutorial) — Start Memorix with the sample dataset
- `first-revision-safe-record` (tutorial) — Read and write the first revision-safe record
- `compare-views` (tutorial) — Compare raw, composed, and abstract views
- `relationships-lab` (tutorial) — Define, store, and traverse relationships
- `conflict-lab` (tutorial) — Recover from a stale revision conflict
- `install-pack-lab` (tutorial) — Validate and explicitly install a metadata pack
- `analysis-decision-lab` (tutorial) — Move from records to analysis and a decision
- `add-aps-simulation-to-service` (tutorial) — Add APS simulation to a service or connector
- `agent` (glossary) — Agent
- `scope` (glossary) — Scope
- `source` (glossary) — Source
- `memory` (glossary) — Memory
- `object-type` (glossary) — Object type
- `content-type` (glossary) — Content type
- `data-category` (glossary) — Data category
- `abstract` (glossary) — Abstract
- `binding` (glossary) — Binding
- `mapping` (glossary) — Mapping
- `relationship-definition` (glossary) — Relationship definition
- `relationship-reference` (glossary) — Relationship reference
- `revision` (glossary) — Revision
- `analysis` (glossary) — Analysis
- `decision` (glossary) — Decision
- `intelligence-proposal` (glossary) — Intelligence proposal
- `pack-version` (glossary) — pack version
- `scope-apply` (visual) — Scope must be applied explicitly before work begins.
- `revision-conflict` (visual) — Stale writers are rejected; the record stays at the newer revision.
- `memorix-synthetic-basic` (sample-data) — memorix-synthetic-basic
- `memorix-studio` (ui-client) — Memorix Studio
- `memorix-records` (api) — Memorix records API
- `12-knowx` (book) — Building KnowX
- `14-getting-started-and-tutorials` (book) — Getting Started & Tutorials

## One-way `relatedTo` edges

- `org-agent-scope` → `agents-inheritance`
- `agents-inheritance` → `effective-metadata`
- `sources-and-memory` → `raw-records`
- `object-content-category` → `composition`
- `explicit-metadata-installation` → `effective-metadata`
- `abstracts-bindings` → `people-union`
- `mappings-transforms` → `raw-records`
- `raw-records` → `composition`
- `relationship-definitions` → `relationship-references`
- `relationship-definitions` → `traversal`
- `traversal` → `resolved-unresolved`
- `record-revisions` → `raw-records`
- `analysis-objects` → `decisions-content`
- `analysis-objects` → `intelligence-proposals`
- `decisions-content` → `intelligence-proposals`
- `apply-scope` → `org-agent-scope`
- `inspect-effective-metadata` → `effective-metadata`
- `choose-access-method` → `raw-records`
- `choose-access-method` → `composition`
- `choose-access-method` → `people-union`
- `first-revision-safe-write` → `record-revisions`
- `reload-retry-conflict` → `record-revisions`
- `validate-install-pack` → `explicit-metadata-installation`
- `validate-install-pack` → `pack-versioning`
- `save-pack-version` → `pack-versioning`
- `save-pack-version` → `explicit-metadata-installation`
- `stage-proposal` → `pack-versioning`
- `stage-proposal` → `intelligence-proposals`
- `stage-proposal` → `explicit-metadata-installation`
- `compare-pack-versions` → `pack-versioning`
- `restore-pack-version` → `pack-versioning`
- `restore-pack-version` → `explicit-metadata-installation`
- `publish-pack-release` → `pack-versioning`
- `publish-pack-release` → `explicit-metadata-installation`
- `define-traverse-relationship` → `relationship-definitions`
- `define-traverse-relationship` → `traversal`
- `diagnose-unresolved` → `resolved-unresolved`
- `compose-subject-ui` → `composition`
- `query-people-abstract` → `people-union`
- `evidence-to-decision` → `analysis-objects`
- `evidence-to-decision` → `decisions-content`
- `inspect-agent-inheritance` → `agents-inheritance`
- `inspect-agent-inheritance` → `effective-metadata`
- `trace-source-to-memory` → `sources-and-memory`
- `trace-source-to-memory` → `raw-records`
- `choose-object-content-category` → `object-content-category`
- `choose-object-content-category` → `raw-records`
- `bind-abstract-view` → `abstracts-bindings`
- `bind-abstract-view` → `people-union`
- `apply-mapping-transform` → `mappings-transforms`

## Using this graph

- Prefer `GRAPH.json` for neighbor / path queries (SDK: `graph()`, `neighbors()`, `path()`).
- Prefer `SEARCH.json` for text search and `INDEX.md` for browsing.
- Code topology tools (e.g. Graphify) are optional authoring sidecars — never product truth.
