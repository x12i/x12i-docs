# Author and install a metadata pack

> **Use case id:** `install-metadata-pack`
> **Goal:** Shape agents/OT/CT/abstracts and install/publish deliberately — never auto. Install is metadata only.
> **Audiences:** developers
> **Tags:** metadata, install

## Reading path

1. **Metadata, Agents, Abstracts & Mappings** (developers) → chapters: `2-pack-shape-memorix-metadata-1`, `3-agents-and-inheritance`, `9-install-and-publish-never-auto`, `11-hard-rules-for-metadata-authors`
1. **Getting Started & Tutorials** (developers) → chapters: `2-getting-started`

## From: Metadata, Agents, Abstracts & Mappings — 2. Pack shape (`memorix-metadata/1`)

A pack is a declarative document (or folder of JSON fragments assembled into one). Conceptual top-level:

```text
agents[]
objectTypes[]
abstractTypes[]
abstractBindings[] # sometimes named bindings
relationshipDefinitions[]
mappings[]
views[]
writes[]
pipelines[]
sources[] / services[] / schedules[] / …
kindDeclarations[]
extensions{} # items keyed by custom kind id
```

Minimal sketch (opx-flavored):

```json
{
 "format": "memorix-metadata/1",
 "agentId": "opx",
 "version": "3.0.0-opx-example",
 "agents": [
 {
 "id": "opx",
 "name": "Operations",
 "parentId": null
 }
 ],
 "objectTypes": [
 {
 "id": "employees",
 "name": "Employees",
 "dataCategory": "entity",
 "contentTypes": [
 { "id": "raw" },
 { "id": "snapshots" }
 ]
 }
 ],
 "abstractTypes": [],
 "abstractBindings": [],
 "relationshipDefinitions": [],
 "mappings": [],
 "views": [],
 "writes": [],
 "kindDeclarations": [],
 "extensions": {}
}
```

**Why this shape:** one agent owns a vocabulary; object types declare concrete subjects; everything else (abstracts, relationships, pipelines) hangs off that vocabulary. Product words live in **tier 2/4** (instance metadata / packs), never hard-coded into tier-1 engines.

---

## From: Metadata, Agents, Abstracts & Mappings — 3. Agents and inheritance

### What an agent is

An agent is a **named metadata scope** — not a chatbot and not a user account. `opx` is the permanent parent agent for the opx journey. Child agents may inherit and override for project-specific packs.

Studio shows inheritance clearly:

![Agents inheritance](../screenshots/02-agents-inheritance.png)

### Ordered `agentIds[]` → effective metadata

The service resolves **effective metadata** from the ordered `agentIds[]` on the request:

```ts
// Conceptual
effective = resolveAgents(metadataStore, ["opx" /* , "project-opx", … */]);
```

Rules of thumb:

1. **Order matters.** Later agents override earlier ones for the same `(kind, id)`.
2. **Inheritance fills gaps.** A child that does not redefine `employees` still sees the parent’s `employees`.
3. **Effective ≠ raw.** `GET /api/metadata/raw` shows one agent’s stored items; `GET /api/metadata/effective` shows the resolved set for the whole `agentIds[]` list.
4. **Scope is orthogonal to data.** `orgId` selects the data universe; `agentIds[]` selects vocabulary. Same org can be queried with different agent sets.

### Ops parent agent

From `memorix-opx-pack`:

```json
{
 "id": "opx",
 "name": "Operations (generic parent)",
 "description": "Complete generic parent agent for ordinary operational work. Permanent Memorix acceptance pack.",
 "parentAgentId": null
}
```

Acceptance drills use:

| Field | Value |
|---|---|
| `orgId` | Fresh `sandbox*` (never a live customer org) |
| `agentIds` | `["opx"]` |

See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).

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

## From: Getting Started & Tutorials — 2. Getting started

**Mental model:** `sandbox*` is a disposable **tenant** (DB isolation). `opx` is the **agent pack** you install inside that tenant — not part of the org name.

Scope headers (every call):

```http
x-memorix-org-id: sandbox<suffix>
x-memorix-agent-ids: opx
```

Fresh `sandbox*` orgs only — never live customer orgs. Singular `agentId` headers are rejected. Prefer `generateSandboxOrgId` from isolation helpers over inventing ids by hand.

### Working loop (do this in order)

| Step | What | Why |
|---|---|---|
| 1 | Install docs for agents: `npm i -D @x12i/memorix-docs` (chapter 1) | Agents need versioned product truth, not scraped HTML |
| 2 | Run the local stack: `node scripts/dev-stack.mjs` (profile `local-stack`, chapter 4) | Turns on service + Studio + opx-source so you have a real boundary |
| 3 | Set scope: fresh `sandbox*` + `agentIds: ["opx"]` | Tenant and vocabulary are separate; wrong scope looks like “missing types” |
| 4 | **Explicitly install** `@x12i/memorix-opx-pack` into that org | Vocabulary must be live before data work; nothing auto-installs |
| 5 | Read/write through `/api/data` only (chapter 5) | Only mutation path — never direct Mongo |
| 6 | Memory → pipeline → relationships (chapters 7–8) | Land exact raw, promote deliberately, then materialize four-field links |

**Install populates metadata only** — agents, object/content types, abstracts, relationships, sources, services, pipelines in the org metadata DB. It does **not** create Alex / WI-100 / PB-2, pull Memory, run pipelines, or seed subject data. Those come from steps 5–6.

Subjects you will meet everywhere: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## Also see

- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.
- **Structural Intelligence** (`10-intelligence`) — Profile data, proposals with evidence, human install boundary.
- **save-and-install-pack-version** (`save-and-install-pack-version`) — 

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
