# Getting Started & Tutorials — Builders

**Audience:** Studio operators taking Memorix from zero to the core loop — Design → Operate → Explore, without living in the API.
**Twin:** [Developers version](../developers/BOOK.md)
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md).
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)

---

## 1. Installation for agents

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

## 2. Getting started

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

## 3. Best practice — three sides and authoring order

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

## 4. Tutorial — run the local stack

Goal: a running Studio against the local opx fixture stack.

**Why:** Design / Operate / Explore need a live service and opx-source; empty screens usually mean the stack is down or scope is wrong.

1. From the monorepo root: `node scripts/dev-stack.mjs` (or ask engineering). Profile: `local-stack`.
2. Open Studio at `http://127.0.0.1:5101/`.
3. Check stack status at `http://127.0.0.1:5103/` — all services healthy.
4. Set the scope bar: fresh `sandbox*` + agent `opx`.

Ctrl+C stops the stack. Never point drills at live customer orgs.

---

## 5. Tutorial — first read and write

Goal: create and edit subject content from Studio, understanding revisions.

**Why:** revision conflicts are the product’s concurrency model — not a failure of Studio.

1. **Explore** — open an existing subject (or create one where the pack allows).
2. Edit a field in the form; save. Studio sends an exact **revision**.
3. Have a colleague (or second tab) edit the same subject; save again — observe the **stale conflict**.
4. Refresh, re-apply your intent, save. That is the intended conflict loop.

Do not ask anyone to “just patch Mongo” — Studio talks only to Memorix Service.

---

## 6. Tutorial — metadata and abstracts

Goal: see how the vocabulary drives every screen.

**Why:** side A (types / abstracts) is what Design installs and what Explore lists; empty People is almost always scope or missing install.

1. **Design → Agents** — inheritance for `opx`.
2. **Design → Types** — employees, contractors, work-items, procedures, activity-events.
3. **Design → Abstracts** — People bound to employees + contractors.
4. **Explore → People** — one unified list; open **Alex**.
5. Edit an abstract field — observe the write landing on **one** concrete record.

If the People list is empty: check scope, then metadata install, then whether concrete snapshots exist.

---

## 7. Tutorial — memory to pipeline

Goal: land exact source material, then promote it — the acceptance path.

**Why:** Memory lands exact raw; pipelines promote deliberately so failures stay visible and retryable.

1. **Operate → Memory** — pull from opx-source; confirm **PB-2** raw landed (`credentialRef` only).
2. **Operate → Runs** — start the promotion pipeline; watch runs / attempts.
3. If a step fails: open the **artifact**, fix metadata/mapping/service, retry from Operate — once, intentionally.
4. **Explore** — open **WI-100**; confirm snapshot / workflow siblings appeared as designed.

Raw sitting in Memory is not a bug — promotion is always an explicit pipeline path.

---

## 8. Tutorial — relationships

Goal: links as navigation, never copied payloads.

**Why:** four-field links are the product; pasted “associated*” blobs on a record are a defect.

1. **Design** — confirm relationship definitions exist for the pack.
2. **Operate** — run relationship verify / rebuild.
3. **Explore** — open **WI-100**; traverse links to **Alex** and **PB-2**.
4. Confirm expansion shows current targets — no pasted “associated employee” blocks. If you see one, escalate with a screenshot.

You now have the core loop: **docs → stack → scope → install → data → memory/pipeline → relationships**.

---

## 9. Where to go next

| Need | Book |
|---|---|
| Studio areas in depth | [Workflow & Studio](../../09-workflow-and-studio/builders/BOOK.md) |
| Platform mental model | [Platform Overview](../../00-platform-overview/builders/BOOK.md) |
| Pipelines in depth | [Building Pipelines](../../08-pipelines/builders/BOOK.md) |
| Install / author packs | [Agent Packs & OpX](../../11-agent-packs-and-opx/builders/BOOK.md) |
| Reviewing intelligence | [Structural Intelligence](../../10-intelligence/builders/BOOK.md) |

Or take the interactive path: open **/journey** on the docs site.
