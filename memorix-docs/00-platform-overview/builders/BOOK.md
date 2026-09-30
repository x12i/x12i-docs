# Memorix Platform Overview — Builders

**Audience:** Power users, product managers, and authors who work in Memorix Studio. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md)

---

## How to read this guide

1. Start with **what you are looking at** — Studio is the only product UI.
2. Learn the **three Studio areas** and the **ops data path**.
3. Use the **words** table until they feel natural; then follow the reading order into deeper books.
4. Always work in an acceptance workspace (`sandbox*` + agent `opx`) for drills.

---

## 1. What you are looking at

Memorix stores structured records about subjects (people, work items, procedures). **Metadata** describes *what kinds of things exist* and *how they relate*. You design that metadata and operate runs in **Studio** — the only product UI.

Studio always talks to **one** backend: Memorix Service. You set organization + agent scope in the scope bar. Host-app engineers install **`@x12i/memorix-sdk`** against a running service; as a builder you usually just open Studio.

**Packages** (Design → Packages) is where you install system packs and, when Magit is configured, browse catalog channels and release sets. Operator runbook: [Magit typed store](../../../documentation/magit-typed-store-runbook.md). Story of Memorix as a Magit embedder: [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com).

![Scope bar](../screenshots/01-isolated-workspace-scope.png)

### The central idea (builder wording)

> **One kind of content about one stable subject.**

Same subject → same id. Different kinds of information → siblings on that subject (**composition**). Links between different subjects → **relationships** (never copied into each other). Unified lists like “People” → **abstracts** (virtual views, not separate databases).

---

## 2. Three Studio areas

```mermaid
flowchart LR
 Design[Design] --> Operate[Operate]
 Operate --> Explore[Explore]
 Design -.->|metadata install| Operate
 Explore -.->|inspect results| Design
```

| Area | You do this |
|---|---|
| **Design** | Agents, sources, object/content types, abstracts, relationships, mappings, views, services, pipelines, schedules, intelligence proposals, metadata install/publish |
| **Operate** | Runs, attempts, schedules, failures, artifacts, memory pulls, relationship verify/rebuild, intelligence runs |
| **Explore** | Concrete and abstract records, composition, relationships, workflow, analysis, decisions |

Operator screens use lists, forms, and confirmations. Raw JSON lives under expandable technical details — you should not need it for ordinary review.

### Scope bar (always)

Before any meaningful work:

1. Choose a **fresh** `sandbox*` organization (never a live customer org).
2. Set agent to **`opx`** (or the agent set your pack documents).
3. Confirm you are looking at the expected Design / Operate / Explore context.

---

## 3. How data moves (builder view)

```text
External source (opx-source)
 → Memory pull lands exact raw payload
 → Pipeline maps / validates / writes subject content
 → Relationship engine materializes navigation links
 → Explore shows composition + links (never copied payloads)
```

![Composed subject](../screenshots/10-composed-subject.png)

### What “exact raw” means

Memory keeps the source bytes (or structured raw) so you can prove what arrived. Pipelines *promote* that into subject content (snapshots, workflow, KnowX, …). Relationships then become the fast way to navigate between subjects in Explore.

### Agents and inheritance

In Design → Agents you see how packs and child agents contribute definitions. Effective metadata for your scope is the resolved union — not a single flat file you edit blindly.

![Agents inheritance](../screenshots/02-agents-inheritance.png)

---

## 4. Words you need

| Word | Meaning |
|---|---|
| Subject | The thing (`WI-100`) |
| Content | One kind of info about it (snapshot, workflow, …) |
| Composition | Several content kinds on the **same** subject |
| Relationship | Link between **different** subjects |
| Abstract | A unified *view* of several concrete types — not a separate database |
| Revision | Version number used to prevent overwriting someone else's edit |
| Memory | Where exact source material lands before promotion |
| Pipeline | Ordered, retryable steps that transform and write |
| Service | A named capability pipelines (or operations) can invoke |
| Intelligence | Profiles and *proposals* — never auto-installs metadata |
| KnowX | Knowledge claims as content (`NODE` / `EDGE`) with provenance |

Full glossary: [_shared/glossary.md](../../_shared/glossary.md).

---

## 5. A short opx tour (what success looks like)

Use subjects from the permanent narrative: employee **Alex**, work item **WI-100**, playbook **PB-2**.

1. **Design** — confirm opx metadata is installed for your `sandbox*` org.
2. **Operate** — run a Memory pull from opx-source; inspect landing of raw material.
3. **Operate** — start the relevant pipeline; watch attempts and artifacts.
4. **Explore** — open `WI-100` (or Alex); confirm composition siblings appear.
5. **Explore** — traverse relationship links; confirm you see navigation, not pasted neighbor fields.
6. **Design / Operate** — if intelligence proposed metadata, review and **explicitly** install or reject — never expect auto-install.

---

## 6. Rules builders enforce

- Fresh `sandbox*` + agent `opx` for acceptance and drills.
- No live customer orgs as playgrounds.
- Relationships never copy the other record’s payload into this one.
- Abstracts are views — you always write to a **concrete** type.
- Intelligence proposes; humans install.
- Deterministic fixtures for acceptance — do not require live AI to prove the platform.
- When something fails, capture: org, agents, subject id, content type, revision, run/attempt id — then escalate with that packet.

Hard rules (full): [HARD-RULES.md](../../HARD-RULES.md).

---

## 7. What not to expect

- A second “admin UI” besides Studio
- Nested “associated employee” blobs on records
- An abstract `recordId` you can write to directly
- Mongo `_id` as business identity — business identity is `recordId`
- Pipelines that silently invent relationship links outside the engine
- Host apps that bypass the service with direct database edits

---

## 8. Recommended reading order

1. This overview
2. [Format for Dummies (builders)](../../01-format-for-dummies/builders/BOOK.md)
3. [Workflow & Studio](../../09-workflow-and-studio/builders/BOOK.md)
4. [Metadata, agents & abstracts](../../05-metadata-agents-abstracts/builders/BOOK.md)
5. [Relationships & Memory](../../06-relationships-and-memory/builders/BOOK.md)
6. [Pipelines](../../08-pipelines/builders/BOOK.md) / [Services](../../07-services/builders/BOOK.md) as needed
7. [KnowX](../../12-knowx/builders/BOOK.md) when reviewing knowledge claims
8. [Intelligence](../../10-intelligence/builders/BOOK.md) · [Agent packs & ops](../../11-agent-packs-and-opx/builders/BOOK.md) · [Migration & troubleshooting](../../13-migration-troubleshooting/builders/BOOK.md)
9. Pack catalog / channels: [Magit typed-store runbook](../../../documentation/magit-typed-store-runbook.md) · [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com)

API-level detail → [developers twin](../developers/BOOK.md).

---

## 9. Acceptance workspace

Always use a fresh `sandbox*` organization with agent `opx`. Never use live customer orgs for drills. See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).
