# Metadata, Agents, Abstracts & Mappings — Builders

**Audience:** Studio authors managing agents, types, abstracts, mappings, and installs. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Prerequisites:** [Platform overview (builders)](../../00-platform-overview/builders/BOOK.md) · [Format for Dummies (builders)](../../01-format-for-dummies/builders/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense Studio guide. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central idea** — metadata is the vocabulary Studio and engines share.
2. Walk the **Design screens** with the screenshots — that is your daily surface.
3. Use the **builder workflow** and **ops checklist** when installing or changing packs.
4. Always work in a fresh `sandbox*` organization with agent **`opx`**. Never use live customer orgs as playgrounds.

---

## The central idea

Metadata answers:

> **What kinds of things exist here, how do they look when unified, and what is allowed to run?**

| You see in Studio | What it means |
|---|---|
| Agent | Whose vocabulary you are using (`opx`) |
| Object / content types | Concrete subjects and the kinds of information they can wear |
| Abstract | A unified *view* (People) over concrete types — not a separate database |
| Mapping | A deterministic field rename / reshape |
| Install / publish | The deliberate step that makes a pack live |
| Save version | Optional snapshot of a pack (not live) before you install — when versioning is enabled |

Runtime records are separate. You design metadata in **Design**, run jobs in **Operate**, and inspect results in **Explore**.

Ops subjects you will meet: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## 1. Scope before everything

In the Studio scope bar:

1. Choose a **fresh** `sandbox*` organization.
2. Set agent to **`opx`** (or the agent set your pack documents).
3. Confirm Design / Operate / Explore are looking at that scope.

Wrong scope is the most common “metadata disappeared” false alarm.

---

## 2. Design screens you will use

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

## 3. Builder workflow (ops)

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

## 4. Custom kinds (when built-ins are not enough)

Some product clients need their own descriptor vocabulary (for example UI tab packs) that Memorix should **store and inherit**, but **not execute**.

1. **Declare** a namespaced kind (`acme.ui-tabs`) under kind declarations.
2. **Author** items for that kind.
3. **Install** the pack — same explicit install step as other metadata.
4. Read them back via effective metadata / metadata kinds APIs (your host app consumes them).

Use **object types**, **views**, and **writes** for Memorix-native shape and screens. Use **custom kinds** only for client-owned descriptor families. Platform pipelines and the data plane will not run custom kinds for you.

| Need | Use |
|---|---|
| Subject kinds and content kinds | Object / content types |
| Studio-friendly lists and forms | Views / writes |
| Client-only UI descriptors | Custom kinds |
| Field renames | Mappings |
| Connect different subjects | Relationship definitions (next book) |

---

## 5. Abstracts in plain language

Think of abstracts as **saved searches that look like types**.

- **People** means “show me employees and contractors together.”
- Editing a People field in a reverse-write flow updates **one** real employee or contractor record.
- There is no orphan “abstract person” sitting in a hidden table.

If Explore’s People list is empty:

1. Confirm the abstract and bindings are installed for `opx`.
2. Confirm concrete snapshots exist (Alex as an employee, …).
3. Confirm you are in the right `sandbox*` org.

---

## 6. Mappings in plain language

A mapping is a **recipe for renaming and reshaping fields** without calling an external system.

Examples:

- Source `name` → raw `data.displayName`
- Abstract `title` → employee snapshot title path

If the work needs an HTTP call, a model, or retries, that is a **service** or **pipeline** — not a mapping alone.

---

## 7. Ops checklist (builders)

Work subjects: **Alex**, **WI-100**, **PB-2**.

- [ ] Scope bar shows fresh `sandbox*` + agent `opx`
- [ ] Design → Agents shows `opx` inheritance as expected
- [ ] Design → Types lists employees, contractors, work-items, procedures, activity-events
- [ ] Design → Abstracts shows People bound to employees + contractors
- [ ] Mappings for source/abstract paths are present (or intentionally unchanged)
- [ ] Metadata validated without blocking errors
- [ ] **Install / publish completed deliberately** (screenshot `19` style confirmation)
- [ ] Explore → People lists expected subjects once data exists
- [ ] No intelligence proposal was left “assumed installed”

When something fails, capture: org, agents, abstract or type id, install action time, and whether you were looking at raw vs effective metadata — then escalate with that packet.

---

## 8. Rules builders enforce

- Fresh `sandbox*` + agent `opx` for acceptance and drills.
- No live customer orgs as playgrounds.
- Abstracts are views — you always write to a **concrete** type (directly or via reverse-write).
- Intelligence proposes; humans install.
- Save version (when available) is history only — install is what goes live.
- Custom kinds do not become secret engines.
- Deterministic fixtures for acceptance — do not require live AI to prove metadata.
- Permanent narrative stays non-cyber ops.

Hard rules (full): [HARD-RULES.md](../../HARD-RULES.md).

---

## 9. What not to expect

- An abstract subject id you can create in Explore
- A separate “people” database
- Auto-install of intelligence proposals
- Custom kinds that pipelines magically execute
- Metadata changes that appear in another org without installing there
- Nested “associated employee” blobs as a substitute for relationships

---

## 10. Recommended next reading

1. [Relationships & Memory (builders)](../../06-relationships-and-memory/builders/BOOK.md) — sources, pulls, link definitions
2. [Workflow & Studio (builders)](../../09-workflow-and-studio/builders/BOOK.md) — Operate / Explore depth
3. [Pipelines (builders)](../../08-pipelines/builders/BOOK.md) — how mappings run inside steps
4. [Agent packs & ops (builders)](../../11-agent-packs-and-opx/builders/BOOK.md) — pack authoring
5. API-level detail → [developers twin](../developers/BOOK.md)

Tutorial companion: [documentation/tutorials/03-metadata-and-abstracts.md](../../../documentation/tutorials/03-metadata-and-abstracts.md).
