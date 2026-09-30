# Memorix Format for Dummies — Builders

**Audience:** Studio builders and product managers who need the record mental model without API detail. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense Studio guide. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **central idea** — one kind of content about one stable subject.
2. Match the **screenshots** to what you see in Explore.
3. Learn **composition vs relationship** and **abstracts** before editing anything.
4. Use the **ops walkthrough** with Alex / WI-100 as your acceptance drill.
5. Envelope / CLI depth → [developers twin](../developers/BOOK.md).

---

## The central idea

A Memorix record is:

> **One kind of content about one stable subject.**

| Field you see | Question it answers |
|---|---|
| Subject id (`recordId`) | Which thing is this about? |
| Object type | What kind of thing (work-item, employee, …)? |
| Content type | What kind of information (snapshot, workflow, analysis, …)? |
| Revision | Which edit version am I looking at? |

Same subject → same id. Different kinds of information → siblings (**composition**). Links between different subjects → **relationships** (never copied into each other).

```text
WI-100 (one subject id)
 ├─ snapshots ← “what the work item looks like”
 ├─ workflow ← “who is reviewing / what state”
 ├─ analysis ← “one analysis instance” (may have siblings)
 └─ … other kinds

Alex (different subject id)
 └─ linked to WI-100 via a relationship — not pasted into WI-100’s snapshot
```

Always work in a fresh **`sandbox*`** org with agent **`opx`** when drilling this model.

---

## 1. What you see in Explore

### A single content document

![Raw record](../screenshots/09-raw-record.png)

One content document about one subject — for example a work-item snapshot. You can open technical details for JSON, but ordinary review should stay on forms and status.

### Composition (siblings)

![Composed subject](../screenshots/10-composed-subject.png)

Ask Explore for “everything about WI-100” and Studio shows **siblings** — snapshot, workflow, analyses — without flattening them into one blob. Same subject id; different content types.

### Discriminators (many instances)

![Discriminators](../screenshots/12-analysis-decision-discriminators.png)

Some content types allow **many instances** on the same subject (for example several analyses or decisions). A **discriminator** labels which instance you are looking at so saves do not overwrite the wrong sibling.

| Idea | Builder meaning |
|---|---|
| One snapshot | Usually one current business picture |
| Many analyses | Each needs a clear label (discriminator) |
| Workflow | Process / assignment state — ordinary sibling, not a separate product |

---

## 2. Composition vs relationship

```text
Same recordId → composition (siblings on one Explore page)
Different recordIds → relationship (link + expansion)
```

| Composition | Relationship |
|---|---|
| Snapshot + workflow on WI-100 | Alex **assigned to** WI-100 |
| Same subject id | Two subject ids |
| Siblings listed together | Four-field link; expansion shows current targets |

Relationships remember *who links to whom* and *why*. They do **not** paste the other record’s fields into this one. If you see a nested “associated employee payload” inside a work-item snapshot, that content is wrong — screenshot and escalate.

---

## 3. Abstracts (unified views)

An abstract type (for example **People**) is a **virtual union** of concrete types (employees + contractors). There is no separate “people database.”

| You can | You cannot |
|---|---|
| List People in Explore | Write to an abstract `recordId` as if it were concrete |
| Use abstracts in relationship *definitions* | Expect a physical abstract collection |
| Drill into a concrete employee/contractor | Treat Mongo `_id` as the business id |

Writers always target a **concrete** object type. Business identity is always `recordId`.

---

## 4. Revision (why saves sometimes conflict)

Every content instance has a **revision**. When you save, Studio sends the revision it believes is current. If someone else saved first, you get a **stale conflict** — refresh, re-apply your intent, save again.

That is protection, not a bug. Do not ask for a Mongo force-write.

---

## 5. Words you need in Studio

| Word | Meaning |
|---|---|
| Subject | The thing (`WI-100`, Alex) |
| Content | One kind of info about it |
| Composition | Several content kinds on the **same** subject |
| Relationship | Link between **different** subjects |
| Abstract | Unified *view* of several concrete types |
| Discriminator | Label for which instance among many |
| Revision | Version used to prevent silent overwrite |
| Memory | Exact source material before promotion |
| Workflow | Process/assignment sibling content |

Full glossary: [_shared/glossary.md](../../_shared/glossary.md).

---

## 6. Short ops walkthrough

Subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

1. Scope bar → fresh `sandbox*` + agent `opx`.
2. Explore → open a single raw/content record (screenshot 09).
3. Explore → open WI-100 **composition** — confirm siblings (screenshot 10).
4. Explore → open analyses/decisions — note discriminators (screenshot 12).
5. Explore → traverse a relationship from Alex or WI-100 — confirm expansion, not copied payloads.
6. Optional: edit workflow on WI-100; if you hit a conflict, refresh and retry.

---

## 7. Decision tree

```text
Am I looking at one subject with several panels?
└─ Composition (siblings)

Am I jumping from one subject to another?
└─ Relationship (link)

Is this a unified “People” list?
└─ Abstract view — drill into concrete types to edit

Did save conflict?
└─ Refresh → re-apply → save (revision)

Do I see nested associated blobs?
└─ Wrong — escalate with screenshot
```

---

## 8. What not to expect

- Nested “associated employee payload” blocks on records
- An abstract `recordId` you can write to directly
- Mongo `_id` as business identity — business identity is `recordId`
- A second product UI besides Studio for ordinary operator work
- Intelligence that silently changes types (proposals need explicit install)

---

## 9. Anti-patterns

| Anti-pattern | Why it hurts | Do this instead |
|---|---|---|
| Treat composition as “one big JSON blob” | Loses revisions / siblings | Keep content types separate |
| Copy neighbor fields into this record | Stale data / wrong model | Relationships + expansion |
| Ignore discriminators on analyses | Overwrite the wrong instance | Pick the labeled instance |
| Practice on live customer orgs | Contamination | Fresh `sandbox*` + `opx` |
| Raw JSON as the only review surface | Miss conflicts and evidence | Forms + status first |

---

## 10. Next

| Track | Link |
|---|---|
| Envelope / validate / migrate | [Developers twin](../developers/BOOK.md) |
| Studio Design / Operate / Explore | [Workflow & Studio builders](../../09-workflow-and-studio/builders/BOOK.md) |
| Relationships & Memory | [Relationships & Memory builders](../../06-relationships-and-memory/builders/BOOK.md) |
| Metadata & abstracts | [Metadata builders](../../05-metadata-agents-abstracts/builders/BOOK.md) |
| Conflicts & escalate | [Migration & troubleshooting builders](../../13-migration-troubleshooting/builders/BOOK.md) |

---

*End of Memorix Format for Dummies — Builders.*
