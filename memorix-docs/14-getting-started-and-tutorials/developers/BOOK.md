# Getting Started & Tutorials — Developers

**Audience:** Engineers taking Memorix from zero to the core loop: metadata → data → Memory/pipeline → relationships.
**Twin:** [Builders version](../builders/BOOK.md)
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md).
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)

---

## 1. Installation for agents

Give your AI tooling the Memorix docs as a package before anything else:

```bash
npm i -D @x12i/memorix-docs
```

### Why install it

- **Versioned product truth for agents.** Cursor / Codex / CI agents get a pinned, upgradable knowledge surface — no stale prompts, no scraped HTML.
- **Structured Markdown.** Per-book MD, chapter indexes, use-case packs, and `agent-manifest.json` ship inside the package.
- **Typed discovery.** `listUseCases`, `getBookMarkdown`, `getUseCaseMarkdown` answer “which book / chapter?” without hallucinated paths.
- **Knowledge out of prompts.** Product rules (four-field relationships, explicit installs, V2 envelope) live in a dependency you update deliberately.

### The devDependency rule

`@x12i/memorix-docs` documents the product for tools. It is **never** a production runtime dependency:

- Do: `devDependencies`, pin or caret the version, point agent rules/skills at the package.
- Do not: add to `dependencies`, import from shipped product code, or fork the content.

Humans do not need the package — this website is the human surface.

---

## 2. Getting started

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

## 3. Best practice — three sides and authoring order

Build Memorix work in **three sides**. Order matters: every later piece must reference something that already exists.

| Side | What you author | Why it comes here |
|---|---|---|
| **A — Vocabulary** | Object/content types, abstracts + bindings, relationship **definitions** | Nouns first — engines and UIs need legal addresses |
| **B — Capabilities** | Services (only if mappings / Memory / relationships are not enough) | Verbs that need custom code, remote I/O, or AI |
| **C — Runtime** | Memorix data plane (`/api/data`), Memory, pipelines (+ optional schedule) | Ordered, retryable runs that wire A and B and persist through canonical ports |

### Authoring checklist (inside a pack)

1. **Scope** — org + agent in every call. *Why:* isolation + effective metadata resolution.
2. **Object / content types** — what subjects exist and what content they may wear. *Why:* format freezes the envelope; metadata declares legal OT/CT pairs.
3. **Sources** — where Memory pulls from (`credentialRef` only, never raw secrets). *Why:* exact provider bytes land before promotion.
4. **Abstracts + bindings** — optional unified views (People); virtual only. *Why:* UI unions without inventing abstract databases.
5. **Relationship definitions** — how subjects may link (four fields, never copied payloads). *Why:* definition first; instances later.
6. **Mappings / views / writes** — deterministic transforms and list shapes. *Why:* renames are mappings, not services.
7. **Services** — only for custom code, external calls, or AI jobs. *Why:* prefer a mapping for renames; services do not auto-persist.
8. **Pipeline** — ordered run: `memory-pull → map-normalize → validate → write-record → relationship discover/write → enrich/analyze`. *Why:* orchestration last so every step id already exists.
9. **Schedule** — optional trigger. *Why:* separate “when” from “what.”
10. **Validate → explicit install → Operate → Explore.** *Why:* proposals and pack files are not live until install; Explore proves the result.

Rule of thumb: **nouns (A) → verbs that need code (B) → ordered run (C).** Promotion is never automatic merely because raw exists.

Deep dive: [Building Pipelines](../../08-pipelines/developers/BOOK.md) · [Building Services](../../07-services/developers/BOOK.md) · [Author a new agent pack](../../11-agent-packs-and-opx/developers/BOOK.md).

---

## 4. Tutorial — run the local stack

Goal: opx-source + memorix-service + Studio on default ports.

**Why:** you need a live HTTP boundary and fixture source before install or data calls mean anything.

```bash
# from monorepo root
node scripts/dev-stack.mjs
```

Open:

- Studio: `http://127.0.0.1:5101/`
- Stack status: `http://127.0.0.1:5103/`
- OpenAPI: `http://127.0.0.1:5100/api/openapi.json`
- Health: `http://127.0.0.1:5100/health` · `http://127.0.0.1:5102/health`

Variants: `--list` prints URLs without starting; `--dev` runs the service in dev mode. Prod mode needs `MONGO_URI`. Ctrl+C stops the stack. Stack profile name: `local-stack`.

Check:

```bash
curl -sS http://127.0.0.1:5100/health
curl -sS http://127.0.0.1:5102/health
curl -sS http://127.0.0.1:5103/api/status
```

---

## 5. Tutorial — first read and write

Goal: call `/api/data` with correct scope; understand revision preconditions.

**Why:** revision-safe writes through the data plane are the only legal mutation path; stale conflicts are expected, not bugs.

Prerequisite: stack running, opx metadata installed for your `sandbox*` org.

Scope every call:

```bash
ORG=sandbox<suffix>
AGENTS=ops

curl -sS \
  -H "x-memorix-org-id: $ORG" \
  -H "x-memorix-agent-ids: $AGENTS" \
  http://127.0.0.1:5100/api/openapi.json | head
```

Read metadata first — resolve effective object/content types and views so you know legal addresses (paths under `/api/metadata`, see OpenAPI).

Write then read:

1. Create with revision precondition `absent`; update with the exact `revision`.
2. Get / list / compose the same `recordId`.
3. On a stale conflict: re-read, re-apply intent, retry.

Do not: omit scope headers, write with the Mongo driver, or invent list columns in your host — drive UI from metadata views.

---

## 6. Tutorial — metadata and abstracts

Goal: see how agents, object types, and abstracts drive reads/writes.

**Why:** vocabulary (side A) drives every address and screen; empty Design/Explore is almost always wrong scope or missing install.

1. Fetch effective metadata for `x-memorix-agent-ids: opx`.
2. Find an **abstract** (People) and its concrete bindings (employees, contractors).
3. Call abstract list/get routes under `/api/data`.
4. Attempt an abstract patch — observe reverse mapping to **one** concrete writer.

Rules to notice: no abstract collections, no abstract `recordId`, custom kinds store/resolve only — engines ignore them.

Depth: [Metadata, Agents, Abstracts & Mappings](../../05-metadata-agents-abstracts/developers/BOOK.md).

---

## 7. Tutorial — memory to pipeline

Goal: land exact provider payloads, then promote to subject content.

**Why:** raw must land exactly first; promotion is an explicit pipeline so failures stay quarantineable and retryable.

```text
opx-source → /api/memory → objectType-raw → /api/pipelines → snapshots
```

1. Ensure a **source** is declared in metadata (opx-pack provides `opx-source`).
2. Trigger a Memory pull via `/api/memory` — **`credentialRef`** only; raw secrets in the body are rejected.
3. Confirm `*-raw` content exists for the object type (**PB-2** lands here).
4. Run the promotion **pipeline**; watch runs / attempts / artifacts under `/api/pipelines`.
5. Read the resulting `snapshots` via `/api/data`.

Failure modes: mapping errors quarantine the attempt — fix the mapping and retry; promotion never happens just because raw exists.

Depth: [Building Pipelines](../../08-pipelines/developers/BOOK.md) — including the 25-step complete opx tutorial.

---

## 8. Tutorial — relationships

Goal: materialize and verify four-field links between subjects.

**Why:** navigation links are first-class; copied neighbor payloads on source records are a defect.

1. Confirm relationship **definitions** in effective metadata.
2. Ensure both sides have subject content (`recordId`s exist).
3. Call `/api/relationships` **verify** / **rebuild** for a definition.
4. Query links; expand related subjects on read via data plane options.
5. Confirm the stored shape is only:

```text
relationshipId
relationshipDefinitionId
fromRecordId
toRecordId
```

Do not: PUT/DELETE ad-hoc product links (the service returns 405) or copy related payloads onto the source record.

You now have the core loop: **docs → stack → scope → install → data → memory/pipeline → relationships**.

---

## 9. Where to go next

| Need | Book |
|---|---|
| Whole platform map | [Platform Overview](../../00-platform-overview/developers/BOOK.md) |
| Record envelope | [Format for Dummies](../../01-format-for-dummies/developers/BOOK.md) |
| HTTP client patterns | [Runtime Data Client](../../02-runtime-data-client/developers/BOOK.md) |
| Pipelines in depth | [Building Pipelines](../../08-pipelines/developers/BOOK.md) |
| New agent / pack phases | [Agent Packs & OpX](../../11-agent-packs-and-opx/developers/BOOK.md) |

Or take the interactive path: open **/journey** on the docs site.
