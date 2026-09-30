# Memorix glossary

| Term | Meaning |
|---|---|
| **Subject** | The stable thing you talk about (`WI-100`, employee Alex) |
| **Content** | One kind of information *about* a subject (snapshot, workflow, knowx, …) |
| **recordId** | Stable subject identity shared by all sibling content |
| **objectType** | Concrete kind of subject (`work-items`, `employees`, …) |
| **contentType** | Kind of content about the subject (`snapshots`, `workflow`, `knowx`, …) |
| **dataCategory** | Storage universe: `entity` \| `event` \| `knowledge` |
| **revision** | Monotonic version of one content instance; concurrency precondition |
| **Composition** | Multiple content types / instances on the **same** `recordId` |
| **Relationship** | Navigation between **different** `recordId` values via four-field links |
| **Abstract** | Virtual projection over concrete types — never stored as its own collection |
| **Memory** | Exact source landing (`*-raw`) plus operational pull context |
| **Four-field link** | `fromRecordId`, `toRecordId`, `relationshipDefinitionId`, deterministic `relationshipId` |
| **KnowXEntity** | One abstract name for KnowX NODE and EDGE claims |
| **epistemic.state** | Lifecycle of a claim (fact, assumption, …) — not numeric confidence |
| **Studio** | Sole product UI (`memorix-studio`) — Design · Operate · Explore |
| **Service (HTTP root)** | Sole HTTP composition root (`memorix-service`) — product `/api/*` |
| **Callable service** | Named pipeline capability (`services[]` in metadata; runtime `ServiceRef`) — not the same as `memorix-service` |
| **Canonical data port** | Pipeline `PortHandler` for a `StepKind` (read/write/enrich/…) — not a TCP port |
| **TCP / zone port** | Local bind from `@x12i/ports-manager` (Memorix **5100–5119**; even=API, odd=UI) |
| **core-service** | HTTP compliance kit: zone port, `/health`, `/_live`, `x-correlation-id` |
| **api-live-view** | Embeddable `/_live` UI (usually via core-service) |
| **ports-manager** | Org port-map zones, avoid/quarantine lists, `createZonePorts` |
| **Stored** | Persisted subject content or relationship links |
| **Virtual** | Composed, expanded, or projected at read time |
| **Operational** | Runs, ledgers, artifacts, quarantines (not ordinary subject content) |
