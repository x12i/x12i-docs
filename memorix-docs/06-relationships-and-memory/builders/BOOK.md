# Relationships & Memory — Builders

**Audience:** Studio users configuring sources, pulls, and relationship definitions. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Prerequisites:** [Format for Dummies (builders)](../../01-format-for-dummies/builders/BOOK.md) · [Metadata (builders)](../../05-metadata-agents-abstracts/builders/BOOK.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense Studio guide. Deterministic opx fixtures only — **no live AI required**.

---

## How to read this guide

1. Start with the **plain-language** sections — Memory and Relationships in everyday words.
2. Match the **screenshots** to Design / Operate / Explore as you click through.
3. Use the **checklist** at the end every time you accept a pack or debug missing links.
4. Always work in a fresh `sandbox*` organization with agent **`opx`**.

---

## The central idea

> **Memory keeps the exact source material. Relationships only remember who connects to whom.**

| Piece | Plain meaning |
|---|---|
| Memory pull | “Fetch what the source said and store it as raw proof.” |
| Pipeline | “Turn raw proof into business snapshots and other content.” |
| Relationship definition | “How two kinds of subjects are allowed to connect.” |
| Link | “This subject points to that subject for this reason” — four fields, no pasted neighbor data |
| Unresolved | “We expected a target subject, but it is not there yet.” |

Ops subjects: employee **Alex**, work item **WI-100**, playbook **PB-2**.

---

## 1. Scope bar first

Before pulls or verify/rebuild:

1. Fresh **`sandbox*`** organization.
2. Agent **`opx`**.
3. Confirm Design / Operate / Explore share that scope.

Wrong scope looks like “Memory ran but Explore is empty.”

---

## 2. Memory in plain language

Memory stores the **exact** bytes (or structured raw) from a source so you can always prove what arrived. Pipelines turn those bytes into subject content. Memory itself does **not** “finish” the business record.

![Sources / Memory](../screenshots/03-sources-memory.png)

### Knowledge vs context (builder wording)

| Mode | How long it keeps raw | When you use it |
|---|---|---|
| **Knowledge** | Keeps it (deduped by content hash) | Ordinary opx-source subjects — people, work items, procedures |
| **Context** | Temporary (TTL / discard when work completes) | Short-lived work-item context pulls |

Both land as **raw**. Snapshots appear only after a pipeline promotes them.

### What success looks like

After a pull, Studio Operate → **Memory pulls** shows **Source checkpoints** for each object type / route: **Saved**, **Fingerprints saved**, or **Not established — the next pull starts from the beginning.** You can reset a checkpoint so the next pull starts over. Configure automatic pulls on the same page; they share the same checkpoints as manual pulls.

### Credential references

Sources use a **credential reference** (`credentialRef`) — a pointer to a secret — never a pasted API key in the pull form or in a shared pack.

If a pull fails because of secrets, fix the credential configuration. Do not paste the secret “just this once” into a shared org.

### What success looks like

1. Operate shows a Memory pull run for `opx-source`.
2. Explore (or technical details) shows `*-raw` for the object type.
3. A pipeline run then creates snapshots for Alex / WI-100 / PB-2.
4. You can still open raw later to prove what the source said.

### What Memory will not do

- Will not invent snapshots by itself
- Will not discover relationship links
- Will not call analysis engines
- Will not accept raw secrets in the request body

---

## 3. Relationships in plain language

A relationship **definition** says *how* two kinds of subjects connect (for example People assigned to Work items). After runs, Explore lets you walk **links**. Links remember endpoints and meaning — they do **not** paste the other record’s fields into this one.

![Relationship definition](../screenshots/06-relationship-definition.png)

### The only link shape (why builders care)

Stored links have four fields:

```text
relationship id
definition id
from subject id
to subject id
```

If a screen shows a full nested “associated employee” blob on a work item, that is the old wrong model — escalate; do not teach it as normal.

### Traverse and expand

![Link traversal / expansion](../screenshots/07-link-traversal-expansion.png)

In Explore you walk from Alex to WI-100 (or the reverse) using links. Expansion is a **read-time** convenience. It does not rewrite stored records to embed neighbors.

### Unresolved

![Unresolved relationship](../screenshots/08-unresolved-relationship.png)

If a target is missing, Studio shows **unresolved**. That is a first-class outcome:

- Fix missing subject content (pull / pipeline), or
- Rerun **verify / rebuild** from Operate for that definition,

…rather than hand-editing a link.

---

## 4. Builder workflow (ops)

```text
Design: confirm source + relationship definitions installed
 → Operate: Memory pull (credentialRef)
 → Operate: promote pipeline
 → Operate: relationship verify / rebuild for a definition
 → Explore: walk links; check unresolved list
```

### Design

1. Confirm **opx-source** exists and uses a credential reference.
2. Confirm relationship definitions you care about (assignment, procedures, activity, dependencies, collaboration) are installed for `opx`.
3. Do not assume installing metadata auto-rebuilds all links — rebuild is an explicit Operate action.

### Operate

1. Run a **Memory** knowledge pull; confirm the run and any quarantine.
2. Run the **promote / knowledge** pipeline until snapshots exist for both sides of the link.
3. Run **relationship verify** (or rebuild) for `people-assigned-to-work-items` (then others as needed).
4. Capture run / attempt ids when something fails.

### Explore

1. Open **Alex** and **WI-100**.
2. Confirm composition siblings (snapshot, workflow, …) as expected.
3. Traverse assignment links — navigation only.
4. Open unresolved list — empty or explained.

---

## 5. Ops checklist (builders)

Work subjects: **Alex**, **WI-100**, **PB-2**.

### Memory

- [ ] Scope bar: fresh `sandbox*` + agent `opx`
- [ ] Source uses **credential reference**, not pasted secrets
- [ ] Memory pull run visible in Operate
- [ ] `*-raw` landed for expected object types
- [ ] Promote pipeline produced snapshots (Memory alone is not enough)

### Relationships

- [ ] Relationship definition installed for the agent
- [ ] Both sides have subject content before you expect links
- [ ] Verify / rebuild run from Operate (no hand-made links)
- [ ] Explore shows link traversal for assignment (and others you care about)
- [ ] Unresolved list is empty **or** each item is understood
- [ ] No nested “associated payload” teaching moment left unexplained

When something fails, capture: org, agents, source id, pull run id, relationship definition id, subject ids, and whether the failure was Memory, pipeline, or relationship verify — then escalate with that packet.

---

## 6. Rules builders enforce

- Fresh `sandbox*` + agent `opx` for acceptance and drills.
- No live customer orgs as playgrounds.
- Relationships never copy the other record’s payload into this one.
- Memory lands raw proof; pipelines finish business content.
- Secrets only via credential references.
- Unresolved links are investigated, not ignored.
- Intelligence may propose definitions; humans install; Operate rebuilds deliberately.
- Deterministic fixtures for acceptance — do not require live AI to prove links.

Hard rules (full): [HARD-RULES.md](../../HARD-RULES.md) — especially **#3** (four-field links) and **#8** (data-plane mutations).

---

## 7. What not to expect

- Memory that “also creates snapshots”
- A button that pastes full related records into a subject
- Ad-hoc create/delete of individual product links (the platform rejects that path)
- Auto-rebuild of all links the moment metadata is installed
- Empty Explore while looking at a different org than the one you pulled into
- Cyber/vuln stories as the permanent product narrative

---

## 8. Recommended next reading

1. [Pipelines (builders)](../../08-pipelines/builders/BOOK.md) — promote and relationship job steps
2. [Workflow & Studio (builders)](../../09-workflow-and-studio/builders/BOOK.md) — Operate depth
3. [KnowX (builders)](../../12-knowx/builders/BOOK.md) — when links carry knowledge-claim semantics
4. [Metadata (builders)](../../05-metadata-agents-abstracts/builders/BOOK.md) — definitions and install
5. API-level detail → [developers twin](../developers/BOOK.md)

Tutorials: [04 — Memory → pipeline](../../../documentation/tutorials/04-memory-and-pipeline.md) · [05 — Relationships](../../../documentation/tutorials/05-relationships.md).
