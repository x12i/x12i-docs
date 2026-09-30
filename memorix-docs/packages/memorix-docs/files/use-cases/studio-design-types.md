# Design object and content types in Studio

> **Use case id:** `studio-design-types`
> **Goal:** Change product shape in Design without shipping engine code.
> **Audiences:** builders
> **Tags:** studio, design, metadata

## Reading path

1. **Workflow & Studio** (builders) → chapters: `1-scope-bar-first-always`, `2-design`
1. **Metadata, Agents, Abstracts & Mappings** (builders) → chapters: `2-design-screens-you-will-use`, `3-builder-workflow-ops`

## From: Workflow & Studio — 1. Scope bar first (always)

![Isolated workspace scope](../screenshots/01-isolated-workspace-scope.png)

Before any meaningful work:

1. Choose a **fresh** `sandbox*` organization (never a live customer org).
2. Set agent to **`opx`** (or the agent set your pack documents).
3. Confirm Design / Operate / Explore reflect that scope.
4. If screens look empty or “wrong types,” fix scope and metadata install before filing a bug.

Forbidden for acceptance drills: legacy/live customer org names. Always `sandbox*` + `opx`.

---

## From: Workflow & Studio — 2. Design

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

## From: Metadata, Agents, Abstracts & Mappings — 2. Design screens you will use

### Agents and inheritance

![Agents inheritance](../screenshots/02-agents-inheritance.png)

Agents are named vocabularies, not chatbots. Child agents inherit from parents and can override. What your scope actually uses is the **effective** set after inheritance — not a single file you edit blindly.

For acceptance drills, stay on parent **`opx`**.

### Object and content types

![Object & content types](../screenshots/04-object-content-types.png)

Object types are concrete subjects (`employees`, `work-items`, `playbooks`, …). Content types are kinds of information about them (`raw`, `snapshots`, `workflow`, …).

When a content type is marked **required**, the pack must also say **why** (`requiredReason`) — for example that identity and lineage depend on landed `raw`. Studio asks for that reason whenever Required is checked.

Same subject keeps the same id. Different content kinds become siblings (composition). You do not flatten everything into one blob.

### Abstracts and bindings

![Abstracts & bindings](../screenshots/05-abstracts-bindings.png)

An **abstract object** is agent vocabulary: a virtual projection over one or more concrete object types. Example: **People** unifies employees and contractors; **Content** projects the `content` object type. There is no separate abstract database and no abstract subject id you can invent. Names are domain nouns — never product-branded.

Bindings say which concrete types participate and how abstract fields map onto concrete snapshot fields.

### People union in Explore

![People union](../screenshots/11-people-union.png)

After metadata is installed and subject content exists, Explore can list **People** as one unified view. Writers still always target a concrete type (or an abstract patch that reverse-maps to one concrete writer).

### Explicit install

![Explicit metadata installation](../screenshots/19-explicit-metadata-installation.png)

Intelligence may **propose** metadata. Proposals are not live until you **install / publish** deliberately. Never expect auto-install.

### Save version (optional)

Pack versioning is on by default when the service has durable Mongo (`METADATA_MAGIT=0` turns it off). Design → **Pack versions** and edit dialogs expose **Save version**, **Versions** (compare / restore / publish a named release set), and an optional install version message. Intelligence can **Stage version** then **Install staged** — stage never goes live by itself. Saving or staging a version does **not** make the pack live — install, restore, or publish does. The pack **checksum** (integrity) is separate from the version stamp. When versioning is disabled, Studio shows a banner at the top of the page and hides those controls. (Builders never need Magit jargon.)

### What install does / does not

| Install **does** | Install **does not** |
|---|---|
| Make agents, types, abstracts, relationships, sources, services, and pipelines **live** for this org | Create Alex, WI-100, or PB-2 subject rows |
| Refresh Design so vocabulary appears | Pull Memory or start a pipeline by itself |
| Change what Operate / Explore are allowed to use | Seed fixture data into subject databases |

**One line:** install = vocabulary only. Subject data still comes from Operate (Memory / pipelines) or Explore writes.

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

- **Format for Dummies** (`01-format-for-dummies`) — Mental model of the record envelope — OT/CT, composition, discriminators, and what is not stored on the record.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
