# Workflow & Studio — Builders

**Audience:** Studio operators and product builders — **primary** guide for Design · Operate · Explore. 
**Twin:** [Developers version](../developers/BOOK.md) (HTTP / embedding). 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense operator documentation. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central idea** — Studio is the only product UI; it talks only to Memorix Service.
2. Set the **scope bar** before anything else.
3. Learn the **three areas** (Design / Operate / Explore), then the **workflow sibling** pattern.
4. Use the **opx tour** with Alex / WI-100 as your acceptance drill.
5. API detail and host embedding → [developers twin](../developers/BOOK.md).

---

## The central idea

> **Studio is how humans design, operate, and explore Memorix — without raw JSON as the primary surface and without touching Mongo.**

| You see | Meaning |
|---|---|
| Scope bar | Which org + agent set you are acting under |
| Design | Metadata and install/publish |
| Operate | Runs, failures, memory, relationship verify |
| Explore | Subjects, composition, links, workflow, analysis |
| Workflow editor | Process state on a subject — ordinary sibling content |

```mermaid
flowchart LR
 Design[Design] --> Operate[Operate]
 Operate --> Explore[Explore]
 Explore -.->|find gaps| Design
```

---

## 1. Scope bar first (always)

![Isolated workspace scope](../screenshots/01-isolated-workspace-scope.png)

Before any meaningful work:

1. Choose a **fresh** `sandbox*` organization (never a live customer org).
2. Set agent to **`opx`** (or the agent set your pack documents).
3. Confirm Design / Operate / Explore reflect that scope.
4. If screens look empty or “wrong types,” fix scope and metadata install before filing a bug.

Forbidden for acceptance drills: legacy/live customer org names. Always `sandbox*` + `opx`.

---

## 2. Design

Author and govern what the platform *can* run. Design nav is nested:

**Services** · Source Connectors · Data Services · AI Services · Target Connectors  
**Data** · Abstract Objects · Object Types · Content Types · Relationships · Views (abstract-only)  
**Work** · Agents · Pipelines · I/O Matrices  
**Packages** · Work Packages · Validation & Install  

| Screen family | You do this |
|---|---|
| Agents | Inheritance and which vocabulary is in scope (Design → Work) |
| Source Connectors | Declared Memory sources; catalog shows **object types** each source populates |
| Object / content types | What subjects exist and what content they may wear |
| Abstracts | Virtual unions (e.g. People) — not separate databases |
| Relationships | Definitions for navigation links (peer Design → Data list) |
| Views | Abstract-only list/item shapes — apps stay connector-agnostic |
| Data / AI Services · Target Connectors | Capabilities and outbound registry |
| Pipelines | Ordered runs (Design → Work) |
| I/O Matrices | Object–property step I/O contracts (matrix / map / abstracts / transforms / try) — custom kind `x12i.io-matrices` in the agent pack |
| Work Packages / Validation & Install | Magit versions and explicit pack install. Operator runbook: [Magit typed store](../../../documentation/magit-typed-store-runbook.md). Memorix-as-embedder: [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com). Studio never imports `@x12i/magit`. |

Schedule definitions and continuous cadence live in **Work Manager → On going**, not Design. Intelligence proposal APIs still exist but are **not** a Design rail item.

Install remains deliberate under Packages.

---

## 3. Operate

Watch and recover work in flight:

| Need | Go to |
|---|---|
| Pipeline / schedule activity | Runs / Attempts / Schedules |
| Why something failed | Failures + Artifacts |
| Source landing | **Memory Pulls** (per-source ops page) |
| Pull position | **Source checkpoints** table on that page (`Saved` / `Fingerprints saved` / `Not established` + reset) |
| Link health | Relationship verify / rebuild |
| Intelligence profiling runs | Intelligence runs (still does **not** install) |

Operate is where you prove the path:

```text
opx-source → Memory (exact raw) → Pipeline → subjects + links → Explore
```

**Memory Pulls** is the permanent source-specific operations screen: scope, run history, checkpoints, and pull controls — not a mix of Design metadata and internal API jargon. Opaque cursors show as **Saved**; never treat a standalone checkpoint edit as proof that raw landed.

Do not “fix” a failed step by hand-editing storage. Fix metadata/mapping/service, then retry from Operate.

---

## 4. Explore

![Composed subject](../screenshots/10-composed-subject.png)

Explore is where you inspect **truth about subjects**:

- Concrete records (employees, work-items, procedures, …)
- Abstract unions (People, …)
- **Composition** — siblings on the same id (snapshot + workflow + analysis, …)
- **Relationships** — four-field links between different ids (expansion shows current targets)
- Workflow / analysis / decisions editors

![Workflow edit](../screenshots/16-workflow-edit.png)

### Composition vs relationship (builder wording)

```text
Same subject id → composition (siblings on one page)
Different subject ids → relationship (link + expansion)
```

You should never see a pasted “associated employee payload” block inside a work-item snapshot. If you do, that content is wrong — escalate with a screenshot.

---

## 5. Workflow content (what you are editing)

Workflow is an ordinary **sibling content type** on a subject (`contentType: "workflow"`), not a separate product database.

Examples in the opx narrative:

- **WI-100** — work-item workflow (state, assignees, steps)
- **KnowX assertion** — review assignment while the claim stays in `knowx` and the decision lives in `confirmations` (see KnowX builders)

### Editing etiquette

1. Open the subject in Explore → Workflow.
2. Change state / assignment in the form (not by inventing nested snapshot fields).
3. Save — Studio sends an exact **revision**.
4. If you get a **stale conflict**, refresh, re-apply your intent, save again (screenshot in migration book).

### KnowX review pattern (Studio)

When reviewing a knowledge claim:

1. Open the assertion subject.
2. Check provenance / epistemic state on KnowX (evidence).
3. Use **workflow** for “who must review.”
4. Record accept/reject on **confirmations**.
5. After accept, relationship links appear for navigation in Explore — links are not a copy of the claim JSON.

---

## 6. Operator UX rules

| Do | Don’t |
|---|---|
| Prefer tables, forms, status, confirmations | Make raw JSON the primary review surface |
| Open technical JSON only when needed | Ask engineers to “just patch Mongo” |
| Keep Design / Operate / Explore jobs separate | Mix install, run, and subject edit without labels |
| Use fresh `sandbox*` for drills | Practice on live customer orgs |
| Explicit metadata install | Expect intelligence to “just apply” |
| Capture org, agents, subject, revision, run id on failure | Escalate with only “it broke” |

Studio talks **only** to Memorix Service. If someone claims Studio “writes Mongo,” they are wrong about the architecture.

---

## 7. Short opx tour (acceptance)

Subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

1. **Scope** — fresh `sandbox*` + agent `opx`.
2. **Design** — confirm opx metadata installed (explicit install if needed).
3. **Operate** — Memory pull from opx-source; confirm raw landed.
4. **Operate** — run the documented pipeline; open artifacts if anything fails.
5. **Explore** — open `WI-100`; confirm composition siblings (snapshot + workflow, …).
6. **Explore** — edit workflow assignment; save; confirm revision bump.
7. **Explore** — traverse relationships; confirm expansion, not copied payloads.
8. Optional: open a KnowX assertion and walk the review siblings (book `12`).

---

## 8. Decision tree

```text
Is the screen empty / wrong types?
└─ Check scope bar → then metadata install → then Memory/pipeline

Am I changing what kinds of things exist?
└─ Design (then explicit install/publish)

Am I watching a run or fixing a failure?
└─ Operate (artifacts first)

Am I inspecting or editing a subject?
└─ Explore (composition / workflow / links)

Is this a review assignment?
└─ Workflow sibling

Is this an accept/reject decision on a claim?
└─ Confirmations (+ KnowX epistemic) — not provenance edits

Did save conflict?
└─ Refresh → re-apply → save (exact revision)
```

---

## 9. Anti-patterns

| Anti-pattern | Why it hurts | Do this instead |
|---|---|---|
| Raw JSON as the main UI | Operators miss conflicts and evidence | Forms + status + confirmations |
| Nested “associated*” blobs | Stale copies / wrong model | Relationships + expansion |
| Review state inside provenance | Mixes process with evidence | Workflow / confirmations |
| Install on a shared live org “to try” | Contaminates customers | Fresh `sandbox*` |
| Retry blindly without reading artifacts | Hides root cause | Operate → Failure → Artifact |
| Second “admin tool” outside Studio | Divergent truth | Studio + service only |

---

## 10. Next

| Track | Link |
|---|---|
| HTTP / embedding | [Developers twin](../developers/BOOK.md) |
| Platform map | [Platform overview (builders)](../../00-platform-overview/builders/BOOK.md) |
| Metadata & install | [Metadata builders](../../05-metadata-agents-abstracts/builders/BOOK.md) |
| Pipelines | [Pipelines builders](../../08-pipelines/builders/BOOK.md) |
| KnowX review | [KnowX builders](../../12-knowx/builders/BOOK.md) |
| Intelligence review | [Intelligence builders](../../10-intelligence/builders/BOOK.md) |
| Install opx pack | [Agent packs builders](../../11-agent-packs-and-opx/builders/BOOK.md) |
| Conflicts & escalate | [Migration & troubleshooting builders](../../13-migration-troubleshooting/builders/BOOK.md) |

---

*End of Workflow & Studio — Builders.*
