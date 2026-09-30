# Start Memorix from zero

> **Use case id:** `start-from-zero`
> **Goal:** Install docs for your agents, set scope, run the stack, and walk the tutorials to the core loop.
> **Audiences:** developers, builders
> **Tags:** getting-started, tutorials, start-here

## Reading path

1. **Getting Started & Tutorials** (developers) → chapters: `1-installation-for-agents`, `2-getting-started`, `3-best-practice-three-sides-and-authoring-order`, `4-tutorial-run-the-local-stack`, `5-tutorial-first-read-and-write`
1. **Getting Started & Tutorials** (builders) → chapters: `1-installation-for-agents`, `2-getting-started`, `3-best-practice-three-sides-and-authoring-order`, `4-tutorial-run-the-local-stack`, `7-tutorial-memory-to-pipeline`

## From: Getting Started & Tutorials — 1. Installation for agents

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

## From: Getting Started & Tutorials — 3. Best practice — three sides and authoring order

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

## From: Getting Started & Tutorials — 4. Tutorial — run the local stack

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

## From: Getting Started & Tutorials — 5. Tutorial — first read and write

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

## From: Getting Started & Tutorials — 1. Installation for agents

Two audiences consume Memorix knowledge:

| Audience | Form | Their “install” |
|---|---|---|
| **Humans (you)** | This website + Studio | None — browse and operate |
| **AI agents & tooling** | `@x12i/memorix-docs` knowledge package | `npm i -D @x12i/memorix-docs` |

Why this matters to you even if you never run npm:

- Everything in these books ships **verbatim** to agents as Markdown — the same rules you enforce in Studio (four-field links, explicit installs) are what agents read.
- If your team wires an AI assistant, ask engineering to install the docs package as a **devDependency** and point the assistant at it — that keeps its answers on the accepted architecture.
- The package is documentation for tools, **never** part of the shipped product.

---

## From: Getting Started & Tutorials — 2. Getting started

**Mental model:** `sandbox*` is a disposable **tenant**. `opx` is the **agent** (vocabulary pack) — not part of the org name.

Scope bar first, always:

1. Choose a **fresh** `sandbox*` organization — never a live customer org.
2. Set agent to **`opx`**.
3. Confirm Design / Operate / Explore show that same scope.

### Working loop (do this in order)

| Step | What | Why |
|---|---|---|
| 1 | Ask engineering to install `@x12i/memorix-docs` for AI tooling (chapter 1) | Agents read the same rules you enforce in Studio |
| 2 | Run the local stack (chapter 4) — or ask engineering for a running Studio (`local-stack`) | You need Design / Operate / Explore against a live service |
| 3 | Set scope: fresh `sandbox*` + agent `opx` | Tenant vs vocabulary; wrong scope looks like empty types |
| 4 | **Design** — explicitly install the opx pack (nothing auto-installs) | Vocabulary must be live before Operate or Explore mean anything |
| 5 | **Explore** — open a subject; edit with revision awareness (chapter 5) | Prove the data plane; never “patch Mongo” |
| 6 | **Operate** — Memory pull, then promotion pipeline, then relationships (chapters 7–8) | Land raw → promote deliberately → materialize links |

**Install populates metadata only.** It does not create Alex / WI-100 / PB-2, pull Memory, or run pipelines. Those happen in Operate / Explore after install.

If screens look empty or show wrong types: fix scope and metadata install before filing a bug.

---

## From: Getting Started & Tutorials — 3. Best practice — three sides and authoring order

In Design, build in **three sides**:

| Side | What you author | Why |
|---|---|---|
| **A — Vocabulary** | Object/content types, abstracts, relationship definitions | Nouns first — Studio and engines need legal addresses |
| **B — Capabilities** | Services only when metadata alone cannot do it | External call, custom code, or AI — a rename is a mapping |
| **C — Runtime** | Memory, pipelines, schedules; Operate runs them | Ordered work that wires A and B and writes through the data plane |

### Authoring checklist (Design)

1. **Scope** — fresh `sandbox*` + agent `opx` in the scope bar. *Why:* isolation + effective metadata.
2. **Object / content types** — what subjects exist (employees, work-items, procedures, …). *Why:* subjects before jobs.
3. **Sources** — where Memory pulls from; credential references only. *Why:* exact source bytes before promotion.
4. **Abstracts** — People-style unions; virtual views, not databases. *Why:* unified lists without fake collections.
5. **Relationships** — definitions for navigation links. *Why:* definition first; instances later.
6. **Mappings / views** — deterministic transforms and list shapes. *Why:* renames are mappings, not services.
7. **Services** — only when Studio metadata alone cannot do it. *Why:* keep side B thin.
8. **Pipeline** — steps in order: pull → map → validate → write → relate → enrich. Separate compute from write. *Why:* every step must reference existing ids.
9. **Schedule** — only when intended. *Why:* “when” is separate from “what.”
10. **Validate → install / publish deliberately → prove in Operate and Explore.** *Why:* pack files are not live until install.

A green enrich step does not mean data was stored — there must be a write step. Promotion is never automatic merely because raw exists.

Deep dive: [Building Pipelines (builders)](../../08-pipelines/builders/BOOK.md) · [Agent Packs & OpX (builders)](../../11-agent-packs-and-opx/builders/BOOK.md).

---

## From: Getting Started & Tutorials — 4. Tutorial — run the local stack

Goal: a running Studio against the local opx fixture stack.

**Why:** Design / Operate / Explore need a live service and opx-source; empty screens usually mean the stack is down or scope is wrong.

1. From the monorepo root: `node scripts/dev-stack.mjs` (or ask engineering). Profile: `local-stack`.
2. Open Studio at `http://127.0.0.1:5101/`.
3. Check stack status at `http://127.0.0.1:5103/` — all services healthy.
4. Set the scope bar: fresh `sandbox*` + agent `opx`.

Ctrl+C stops the stack. Never point drills at live customer orgs.

---

## From: Getting Started & Tutorials — 7. Tutorial — memory to pipeline

Goal: land exact source material, then promote it — the acceptance path.

**Why:** Memory lands exact raw; pipelines promote deliberately so failures stay visible and retryable.

1. **Operate → Memory** — pull from opx-source; confirm **PB-2** raw landed (`credentialRef` only).
2. **Operate → Runs** — start the promotion pipeline; watch runs / attempts.
3. If a step fails: open the **artifact**, fix metadata/mapping/service, retry from Operate — once, intentionally.
4. **Explore** — open **WI-100**; confirm snapshot / workflow siblings appeared as designed.

Raw sitting in Memory is not a bug — promotion is always an explicit pipeline path.

---

## Also see

- **Platform Overview** (`00-platform-overview`) — Surfaces, packages, hard rules, and where to start — developers and builders twins.
- **Agent Packs & OpX** (`11-agent-packs-and-opx`) — Pack layout, harness, sandbox* acceptance, custom kinds, golden V2 validation.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
