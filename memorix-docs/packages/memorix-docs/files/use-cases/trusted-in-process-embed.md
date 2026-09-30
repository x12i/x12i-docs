# Embed Memorix engines in a trusted host

> **Use case id:** `trusted-in-process-embed`
> **Goal:** Know when in-process packages are allowed vs remote HTTP-only clients.
> **Audiences:** developers
> **Tags:** embedding, packages

## Reading path

1. **Platform Overview** (developers) → chapters: `5-packages-when-to-use-what`, `8-hard-product-rules-integrator-checklist`
1. **Structural Intelligence** (developers) → chapters: `12-in-process-vs-http`

## From: Platform Overview — 5. Packages (when to use what)

All of the packages below publish as **`@x12i/memorix-*@3.0.2+`** (Capability SDK `@x12i/memorix-sdk@1.0.0+`). HTTP compliance kits (`ports-manager`, `api-live-view`, `core-service`) are separate `@x12i/*` packages.

| Package | Integrator use |
|---|---|
| **`memorix-sdk`** | **Primary developer edge** — `/client` (pipelines + Explore + checkpoints + raw + `commitPage` + grants), `/worker`, `/authoring`, `/testing` |
| `memorix-client` | Canonical HTTP foundation (re-exported by SDK `/client`); keep for existing installs |
| `memorix-format` | Validate / migrate `memorix-record/2` offline |
| `memorix-metadata` | Declarative contracts + abstract unions |
| `memorix-metadata-runtime` | Install / effective metadata client (trusted boundary) |
| `memorix-mapping` | Deterministic mapping AST execution |
| `memorix-data` | Read/write/compose/abstract (preferred library behind service) |
| `memorix-relationship-store` | Link storage contract (engine-internal; not for ad-hoc writes) |
| `memorix-relationships` | Trusted relationship engine |
| `memorix-memory` | Source pull → `*-raw` landing |
| `memorix-connector-sdk` | Connector Framework authoring (`memorix-connector/1`) |
| `memorix-connector-refs` | Reference connector patterns + APS cert |
| `xml-api-helper` | Thin XML helpers for connectors (`@x12i/xml-api-helper`) |
| `memorix-pipeline` | Pipeline definitions and execution |
| `memorix-pipeline-runtime` | Run/attempt/artifact ledgers |
| `memorix-intelligence` | Structural profiling + proposals |
| `memorix-service` | HTTP composition root |
| `memorix-studio` | Product UI |
| `memorix-opx-pack` | Ops metadata + fixtures pattern |
| `memorix-db-router` | Org/agent DB naming |
| `memorix-mongo` | Mongo helpers used by data plane |
| `memorix-knowx-pack` | First-party KnowX agent pack (tier 4) |

**Two “abstracts” packages:** platform virtual unions are `@x12i/memorix-metadata`. `@x12i/memorix-abstracts@0.1.0` is Map-1 / acquisition envelopes for companion workers — do not install it for Studio abstracts.

**Magit** versions metadata packs (channels, release sets). Memorix embeds `@x12i/magit@2.14.0`. Operators: [typed-store runbook](../../../documentation/magit-typed-store-runbook.md). Public use case: [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com). Studio and remotes use HTTP only — never import Magit in a browser.

### Decision tree — HTTP vs package

```text
Remote host / another product?
 └─ Yes → npm i @x12i/memorix-sdk (or call memorix-service HTTP)
Implement a called service / worker?
 └─ Yes → @x12i/memorix-sdk/worker (+ core-service compliance)
Same trusted process as the platform?
 └─ Yes → may use memorix-data / metadata-runtime / engines in-process
Need to mutate domain content?
 └─ Always through data plane (service or memorix-data) — never raw Mongo
Need to mutate relationship links?
 └─ Only via relationship engine APIs (verify/rebuild/materialize) — never ad-hoc PUT/DELETE
```
---

## From: Platform Overview — 8. Hard product rules (integrator checklist)

These invariants apply to every integration, acceptance example, and ebook:

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]`.
2. Permanent narrative is non-cyber **ops** (employees, work-items, procedures).
3. Relationships are four-field links only — no root `associated*` storage, no copied payloads.
4. Abstracts are virtual projections — no abstract collections / abstract `recordId`.
5. KnowX is one content type + `data.kind` (`NODE` | `EDGE`) + abstract `Content` (not `KnowXEntity`).
6. Provenance (`docHash` + `SourceSpan`) is mandatory for KnowX; `epistemic.state` ≠ extraction confidence.
7. Deterministic fixtures only for acceptance — no live AI required.
8. Mutations go through the data plane (`memorix-service` / `@x12i/memorix-data`), never direct Mongo domain writes.

Full text: [HARD-RULES.md](../../HARD-RULES.md).

---

## From: Structural Intelligence — 12. In-process vs HTTP

| Mode | Use when | Caution |
|---|---|---|
| HTTP `/api/intelligence/*` | Remote hosts, Studio, demos | Prefer for product boundaries |
| In-process `@x12i/memorix-intelligence` | Trusted platform workers | Still must not call install implicitly |

Even in-process, keep proposal creation and metadata install in **separate functions / jobs**. A single “profileAndApply” helper is an anti-pattern.

```ts
// Good: explicit stages
const profile = profileRecords(samples, opts);
const proposal = createProposal(profile, opts);
// ... persist proposal artifact, notify reviewers ...
// later, after approval:
await metadataRuntime.install({ pack: approvedPack, confirm: true, scope });
```

---

## Also see

- **Building Services** (`07-services`) — When to build a service, handlers, pipeline invoke, and core-service / ports-manager / api-live-view.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
