# Explore a composed subject in Studio

> **Use case id:** `studio-explore-subject`
> **Goal:** Read composition vs relationships visually in Explore.
> **Audiences:** builders
> **Tags:** studio, explore

## Reading path

1. **Workflow & Studio** (builders) → chapters: `4-explore`
1. **Format for Dummies** (builders) → chapters: `1-what-you-see-in-explore`, `2-composition-vs-relationship`

## From: Workflow & Studio — 4. Explore

![Composed subject](../screenshots/10-composed-subject.png)

Explore is where you inspect **truth about subjects**:

- A **subject** is the stable thing addressed by `recordId` (never Mongo `_id`)
- A **content record** is one `memorix-record/2` instance about that subject (`objectType` × `contentType`, optional discriminator)
- The **storage key** (Mongo `_id`) is internal — singleton keys often equal `recordId`; discriminated instances use a hash
- Concrete records (employees, work-items, procedures, …)
- Abstract unions (People, …) — virtual projections that keep the concrete `objectType` and `recordId`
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

## From: Format for Dummies — 1. What you see in Explore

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

## From: Format for Dummies — 2. Composition vs relationship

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

## Also see

- **Relationships & Memory** (`06-relationships-and-memory`) — Exact Memory ingest and relationship engine links — never associated* payloads on records.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
