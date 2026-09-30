# Save a pack version then install with lineage

> **Use case id:** `save-and-install-pack-version`
> **Goal:** With pack versioning (default-on with durable Mongo; METADATA_MAGIT=0 disables), save or stage a non-live snapshot, install deliberately (optional versionMessage / proposalId), compare/restore/publish release sets, and verify lineage on /raw. Save/stage ≠ install; checksum ≠ magitCommit.
> **Audiences:** developers, builders
> **Tags:** metadata, versions, install, magit

## Reading path

1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `1-packages-and-http-surface`, `9-install-and-publish-never-auto`, `11-hard-rules-for-metadata-authors`
1. **Metadata, Agents, Abstracts & Mappings** (builders) → chapters: `3-builder-workflow-ops`

## From: Metadata, Agents, Abstracts & Mappings — 1. Packages and HTTP surface

| Package | Role |
|---|---|
| `@x12i/memorix-metadata` | Declarative contracts, multi-agent resolution, metadata-only abstract unions, custom-kind declarations |
| `@x12i/memorix-metadata-runtime` | Install + publish into an org; unified effective-metadata client |
| `@x12i/memorix-mapping` | Deterministic mapping AST + execution (raw → snapshot, abstract property maps, …) |
| `@x12i/memorix-opx-pack` | Permanent opx acceptance pack (agents, types, abstracts, mappings, sources, pipelines) |
| `@x12i/memorix-service` | HTTP `/api/metadata/*` — the remote boundary |

### When to install which package

| You are… | Prefer |
|---|---|
| Remote host app | HTTP `/api/metadata` only (optional `memorix-format` for record validation) |
| Pack author / platform | `memorix-metadata` contracts + examples |
| Installing a pack into an org | `memorix-metadata-runtime` or `/api/metadata/install` · `/api/metadata/publish` |
| Saving a pack version (not live) | `POST /api/metadata/versions` (Magit default-on with durable Mongo; `METADATA_MAGIT=0` disables) |
| Writing deterministic transforms | `memorix-mapping` (usually inside pipeline steps, not as a host dependency) |

### In-process pack authors (platform only)

Remote services and host apps should stay on HTTP. If you author or validate packs **inside** a trusted platform process, the package APIs are:

| Package | Typical APIs |
|---|---|
| `@x12i/memorix-metadata` | `validateMetadataPack`, `resolveEffectiveMetadata`, `fingerprintDefinition` |
| `@x12i/memorix-metadata-runtime` | `createMetadataClient`, `installMetadataPack` / publish helpers (see package README) |

HTTP remains the product boundary for anything outside that process. Do not pull these packages into a remote UI just to “skip the service.”

### Core HTTP routes

```http
GET /api/metadata/effective
GET /api/metadata/raw
GET /api/metadata/kinds
GET /api/metadata/kinds/{kind}
GET /api/metadata/definition?kind=…&id=…
GET /api/metadata/abstracts
POST /api/metadata/validate
POST /api/metadata/install
POST /api/metadata/publish
GET /api/metadata/packs
POST /api/metadata/versions
GET /api/metadata/versions?agentId=
```

#### Pack versions (Magit)

Pack versioning is **on by default** when the service has a **durable Mongo** metadata store (`METADATA_MAGIT=0` disables). The platform can save, stage proposals, list, diff, restore, and publish multi-agent release sets via Magit (`@x12i/magit`) **server-side only** — remote hosts and Studio never import Magit.

| Method | Path | Behavior |
|---|---|---|
| `POST` | `/api/metadata/versions` | Save a version from `pack` or `packId` + required `message`. **Not live**. |
| `GET` | `/api/metadata/versions?agentId=` | History of saved versions (+ HEAD). |
| `GET` | `/api/metadata/versions/:commit?agentId=` | Pack reconstructed at commit. |
| `POST` | `/api/metadata/diff` | Kind/id diff (`from`/`to`: commit, `live`, or `HEAD`). |
| `POST` | `/api/metadata/install` | When Magit is on, also saves a version; stamps ledger + agent-slot lineage. |
| `POST` | `/api/metadata/rollback` | Restore agent pack via Magit apply + rehydrate (`confirm` + `commit`). |
| `POST` | `/api/metadata/publish/plan` | Read-only promote plan + `planHash`. |
| `POST` | `/api/metadata/publish` | Named release + apply commit to live (stub replaced). |
| `GET` | `/api/metadata/raw?agentId=` | Includes `lineage` from latest ledger entry. |

If Magit is disabled or durable Mongo is missing → versioning routes return `503 MAGIT_UNAVAILABLE`. Install still works without Magit; `magitCommit` stays unset. Studio shows a top-of-page banner when versioning is not configured.

```http
POST /api/metadata/versions
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
Content-Type: application/json

{ "packId": "opx", "message": "catalog draft before install" }
```

```http
POST /api/metadata/install
x-memorix-org-id: sandbox…
x-memorix-agent-ids: opx
Content-Type: application/json

{ "confirm": true, "packId": "opx", "versionMessage": "promote catalog draft" }
```

**Save version ≠ install.** Restore and publish require explicit `confirm:true`. **Checksum** is content integrity; **`magitCommit`** is the Magit version id. Studio Design surfaces expose **Save version**, **Versions** (compare / restore / publish), and optional install version messages — without Magit jargon. Multi-Mongo staging/production envs remain later.

Every request carries scope:

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

Singular `agentId` headers are rejected.

OpenAPI: `GET /api/openapi.json` on a running service.

---

## From: Metadata, Agents, Abstracts & Mappings — 9. Install and publish — never auto

Hard product behavior: **Intelligence may propose metadata. Install/publish is always an explicit human or API step.**

![Explicit metadata installation](../screenshots/19-explicit-metadata-installation.png)

### Why never auto-install

- Metadata changes change what engines will run next.
- Accidental install on a shared org is a production incident.
- Proposals can be wrong, incomplete, or unsafe — review is the product.

### What install does / does not

| Install **does** | Install **does not** |
|---|---|
| Write agents, object/content types, abstracts, relationship definitions, sources, services, pipelines, views/writes into the **org metadata DB** | Create subject records (Alex, WI-100, PB-2, …) |
| Change **effective metadata** for the scoped `agentIds[]` | Pull Memory or run pipelines |
| Make vocabulary legal for `/api/data` and Studio Design | Materialize relationship **instances** or seed subject DBs |
| Record install/publish ledgers (operational) | Replace the need for Operate / data-plane writes |

**One line:** install makes the vocabulary live; subject data still needs Memory/pipeline or `/api/data` writes.

### Routes

| Route | Meaning |
|---|---|
| `POST /api/metadata/validate` | Check a pack without making it live |
| `POST /api/metadata/install` | Install into the org metadata DB for the scoped agents |
| `POST /api/metadata/publish` | Publish / promote a validated set per product policy |
| `GET /api/metadata/packs` | List known packs |

`@x12i/memorix-metadata-runtime` is the in-process helper behind those routes. Host apps that only talk HTTP never need to import it.

### Ops acceptance flow

1. Start fresh `sandbox*` + `agentIds: ["opx"]`.
2. Validate the opx pack (or the subset you are changing).
3. Install explicitly.
4. Fetch `/api/metadata/effective` and confirm `People`, `work-items`, relationship definitions, sources.
5. Only then run Memory / pipelines / relationship verify.

If an intelligence proposal looks wrong, **reject it**. Do not install “to see what happens” on a shared org.

Full propose / profile / artifact flow (how proposals are produced and reviewed): [Structural Intelligence](../../10-intelligence/developers/BOOK.md). This book only owns the **install boundary**: proposals are never live until an explicit install/publish.

---

## From: Metadata, Agents, Abstracts & Mappings — 11. Hard rules for metadata authors

1. Acceptance orgs are fresh `sandbox*` with `agentIds: ["opx"]` — never live customer orgs.
2. Permanent narrative is non-cyber **ops** (employees, work-items, procedures).
3. Abstracts are virtual only — no abstract collections / abstract `recordId`.
4. Object types live in agent metadata, not in format.
5. Custom kinds store/resolve only — engines do not execute them.
6. Install/publish is explicit — intelligence never auto-installs.
7. Mutations of subject data go through the data plane — never direct Mongo domain writes.
8. Deterministic fixtures only for acceptance — no live AI required.
9. Pack versioning is Magit in `memorix-service` only (default-on with durable Mongo; `METADATA_MAGIT=0` disables) — save/stage ≠ install; never invent parallel version stores.

Full list: [HARD-RULES.md](../../HARD-RULES.md).

---

## From: Metadata, Agents, Abstracts & Mappings — 3. Builder workflow (ops)

Use this sequence every time you change vocabulary:

1. **Choose agent scope** — `opx` on a fresh `sandbox*` org.
2. **Define or confirm object/content types** — employees, contractors, work-items, procedures, activity-events.
3. **Bind abstracts** — People = employees ∪ contractors; remember: virtual only.
4. **Author mappings** where transforms are deterministic (source fields → raw/snapshot paths, abstract property maps).
5. **Validate**, then **install / publish** deliberately.
6. **Prove in Explore** — People list, Alex, WI-100 composition — before you run Memory or pipelines for real work.

```text
Design vocabulary
 → validate
 → explicit install
 → Explore proves types/abstracts
 → Operate runs Memory / pipelines / relationships
```

### Tips while authoring

- Prefer clear titles and identifiers over clever nested payloads.
- Keep cyber/vendor vocabulary out of the permanent opx narrative.
- If a proposal looks wrong, **reject it** — do not install “to see what happens” on a shared org.
- Treat abstract names as views, not storage.

---

## Also see

- **install-metadata-pack** (`install-metadata-pack`) — 
- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.
- **studio-design-types** (`studio-design-types`) — 
- **Structural Intelligence** (`10-intelligence`) — Profile data, proposals with evidence, human install boundary.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
