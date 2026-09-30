# Memorix hard product rules

These invariants apply to every ebook, README, acceptance example, and site page.

1. **Acceptance orgs** are fresh `sandbox*` with `agentIds: ["opx"]` — never live/legacy customer orgs (`fieldstone`, `neo`, …) as acceptance. Org id is the tenant; `opx` is the agent, not part of the org name.
2. **Permanent narrative** is non-cyber **ops** (employees, work-items, procedures).
3. **Relationships** are four-field links only — no root `associated*` storage, no copied payloads. Author relationship definitions on **abstracts**; consume concrete OT↔OT topology from projection (`buildEffectiveMetadataTopology` / `GET /api/metadata/topology`) — do not put `objectType` on relationship endpoints.
4. **Abstracts** are the agent vocabulary: virtual projections over concrete object-type members (shared properties + relationships). No abstract collections, no abstract `recordId`. Names are domain nouns (`People`, `WorkItems`, `Content`) — never product-branded. Writers always land on concrete members.
5. **Services** (AI and non-AI) **speak only abstracts** — subject I/O ports declare `abstractType` (optional `path`); never `objectType` or `memorix-record/{contentType}` as the contract. Use `role: "connector"` only for connector-adjacent pull/promote workers. Runtime may resolve abstracts → concrete members. Service and relationship **display names** are domain language — never product-branded; pack-prefixed ids (`knowx-*`, `opx-*`) remain OK.
6. **KnowX** is one content type + `data.kind` (`NODE` | `EDGE`) + abstract **`Content`** (first-party agent pack `@x12i/memorix-knowx-pack`). There is no `KnowXEntity` abstract in the shipped pack.
7. **Provenance** (`docHash` + `SourceSpan`) is mandatory for KnowX; `epistemic.state` ≠ extraction confidence.
8. **Deterministic fixtures only** for acceptance — no live AI required.
9. **Mutations** go through the data plane (`memorix-service` / `@x12i/memorix-data`), never direct Mongo domain writes.
10. **Pack versioning** is platform substrate via Magit in `memorix-service` only (default on with durable Mongo; `METADATA_MAGIT=0` disables) — never for subject data / Memory / pipeline runs; Studio and remote hosts use HTTP (`/api/metadata/packages/*` Pack/Restore catalog, plus legacy `/api/metadata/versions|diff|rollback|publish|proposals/*/stage`). Pack / stage ≠ Restore / install. Packages are developer metadata (not org-owned); org is Restore target only. Install/restore may stamp ledger lineage (`magitCommit` / `magitRelease`). Multi-agent publish is atomic or rolls back.
11. **Sources vs services on topology** — sources/streams **feed** object types (concrete ingest); agent services **transform** via authored abstract ports; connector-role workers may land raw. Studio **Connections** shows agent language (abstracts + services + pipelines) — not object types or connectors.
12. **Studio** — sole **design / metadata control-plane** UI. Purpose-built **runtime product** apps (KnowX, Jobs Manager) may own runtime workflows. Browsers do not import Magit or direct DB/runtime SDKs. All product traffic uses `memorix-service` as the sole HTTP composition root.

13. **`recordId`** is the org-wide subject identity. Mongo `_id` is a storage key only. External ids live in `concept.identifiers` and must be adopted as `{issuer}/{kind}/{value}` when used as source identity — never as a bare provider value.
14. **Platform interfaces** `Entity`, `Event`, and `Knowledge` are sealed and always present in effective metadata. Packs must not redefine those ids. Concrete object types implement the interface that matches `dataCategory`.
15. **Ordinary pagination is not snapshot isolation.** Coherent publication reads use the operational publication manifest (`/api/data/publications`).
16. **`agentIds` select effective metadata only** — never record-level authorization. `orgId` selects the data universe.

Canonical contract: [`docs/subject-model-contract.md`](../docs/subject-model-contract.md). Contradiction ledger: [`docs/subject-model-ledger.md`](../docs/subject-model-ledger.md).
