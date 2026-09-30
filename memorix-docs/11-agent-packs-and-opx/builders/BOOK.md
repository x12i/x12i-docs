# Agent Packs & OpX — Builders

**Audience:** Studio builders installing and verifying the opx pack on a fresh acceptance workspace. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense operator checklist. Deterministic fixtures only — **no live AI required**.

---

## How to read this guide

1. Understand **what a pack is** in Studio terms.
2. Run the **fresh sandbox\* install checklist** in order.
3. Confirm **Explore** results for Alex / WI-100 before calling the day done.
4. Use the escalate packet if Memory or pipelines fail after a correct install.

---

## The central idea

> **A pack is a versioned bundle of metadata + sample source data. You install it explicitly into an isolated opx workspace, then operate and explore.**

![Explicit metadata installation](../screenshots/19-explicit-metadata-installation.png)

```text
Fresh sandbox* + agent opx
 → Design: install opx pack (confirm)
 → Operate: Memory pull from opx-source
 → Operate: pipeline green
 → Explore: composition + links for WI-100 / Alex
```

The opx pack is for **acceptance and demos**, not for experimenting on live customer orgs.

---

## 1. What you should see after a good install

| Area | Healthy signal |
|---|---|
| Design → Agents | `opx` (and documented children) present |
| Design → Types | employees, work-items, playbooks, … |
| Design → Abstracts | People-style unions bound to concrete types |
| Design → Relationships | Documented definitions available |
| Operate → Memory | Pull from opx-source succeeds |
| Operate → Runs | Pipeline attempts succeed; artifacts readable |
| Explore | WI-100 composition (snapshot, workflow, …); Alex visible; links expand |

Custom kinds (if your pack declares them): appear under metadata kinds / effective metadata after install. They do **not** by themselves run pipelines.

---

## 2. Install checklist (fresh `sandbox*`)

Work top to bottom. Do not skip scope.

### A. Workspace

- [ ] Create / select a **fresh** `sandbox*` organization
- [ ] Scope bar agent = **`opx`** (or the documented agent set)
- [ ] You are **not** on a live customer org
- [ ] Service + Studio + opx-source are up (prefer `dev-stack`)

### B. Metadata install

- [ ] Design → metadata install / publish for the **opx** pack
- [ ] Confirmation step completed (explicit — not a silent side effect)
- [ ] (Optional) When pack versioning is enabled, **Save version** with a short message before install — history only; it does **not** make the pack live
- [ ] Effective agents/types refresh in Design
- [ ] (Optional) If the pack declares custom kinds, confirm they appear under kinds / effective metadata

### C. Memory

- [ ] Operate → Memory pull from **opx-source** (localhost fixture)
- [ ] Raw material landed for employees / work-items / playbooks / activity-events as documented
- [ ] No raw secrets pasted into forms — credential refs only if prompted

### D. Pipeline

- [ ] Operate → start the documented opx pipeline / schedule
- [ ] Attempts green (or failures opened with readable artifacts)
- [ ] Do not “fix” by inventing subjects outside the data plane

### E. Explore verification

- [ ] Open **WI-100** — composition siblings present (snapshot, workflow, …)
- [ ] Open **Alex** (employee) — snapshot healthy
- [ ] Traverse a relationship link — expansion shows current targets, not pasted neighbor blobs
- [ ] Unresolved targets (if any in the scenario) are visible as unresolved — not silently invented

### F. Optional intelligence

- [ ] If you run intelligence proposals, **review then install/reject** — proposals alone must not change types
- [ ] Prefer shipped opx pack for acceptance demos

---

## 3. Subjects to keep in mind

| Subject | Why it matters |
|---|---|
| **Alex** | Stable employee across siblings |
| **WI-100** | Flagship work item for composition + workflow |
| **PB-2** | Playbook / knowledge path |
| Activity events | Event-category path |

If these are missing after a “green” run, capture run/attempt ids and escalate — do not hand-edit storage.

---

## 4. Author a new agent pack (phased)

When `opx` is not enough, author a child or domain pack in Design — copy **structure** from opx-pack, not customer data. Order matters:

| Phase | What you do in Design | Why | Done when |
|---|---|---|---|
| **1. Agent** | Create agent (or child of `opx`) | Vocabulary scope | Agent visible under Design → Agents |
| **2. Types** | Object + content types | Subjects before jobs | Types list shows your OT/CT |
| **3. Abstracts + relationships** | People-style unions; link definitions | Views and edges before runs | Bindings + defs present |
| **4. Sources / mappings / views** | Memory inputs; transforms; list shapes | Exact raw + deterministic renames | Sources and mappings validate |
| **5. Services** | Only if external/custom/AI needed | A rename is a mapping, not a service | Service listed; not required for every pack |
| **6. Pipeline + schedule** | Ordered steps last; schedule optional | Every step must reference existing ids | Pipeline saves without dangling refs |
| **7. Install → Operate → Explore** | Explicit install on fresh `sandbox*` | Pack files are not live until install | Explore shows composition + links |

Install still **does not** create subjects — Operate Memory/pipelines (or Explore writes) do.

Deep dive: [Getting started — three sides](../../14-getting-started-and-tutorials/builders/BOOK.md).

---

## 5. Custom kinds (builder note)

Some packs declare extra descriptor families (for example UI tab packs):

1. They show up after **install** like other metadata.
2. You can browse them in Design / metadata kinds.
3. Pipelines will **not** execute them for you — use object types, views, and writes for Memorix-native behavior.

If a custom kind “does nothing” in Operate, that is often **by design**.

---

## 6. Decision tree

```text
Empty Design types?
└─ Scope bar → then explicit install → refresh

Memory pull failed?
└─ Is opx-source up? credentialRef? correct agent?

Pipeline green but Explore empty?
└─ Wrong org/agent · or pipeline wrote different object types · check artifacts

Saw nested associated payloads?
└─ Defect — screenshot + escalate (relationships must be links)

Proposal changed types with no install click?
└─ Defect — intelligence must not auto-install
```

---

## 7. Anti-patterns

| Anti-pattern | Why it hurts | Do this instead |
|---|---|---|
| Install on live customer org | Contaminates production | Fresh `sandbox*` |
| Skip confirm on install | Accidental publish | Explicit confirmation |
| Assume custom kinds run jobs | Wrong expectation | Check object types / pipelines |
| Ignore artifacts on failure | Hidden root cause | Operate → Failures → Artifacts |
| Require live AI for opx demo | Fragile | Deterministic fixtures |

---

## 8. Escalate packet

Send developers:

- Org id (`sandbox*`) and agent ids
- Pack id / version and install timestamp
- Memory pull run id (if any)
- Pipeline run / attempt id + failure artifact reference
- Screenshot of scope bar + Explore subject
- Whether fixtures were deterministic (opx-source) or not

---

## 9. Next

| Track | Link |
|---|---|
| Pack layout / harness / goldens | [Developers twin](../developers/BOOK.md) |
| Studio areas | [Workflow & Studio builders](../../09-workflow-and-studio/builders/BOOK.md) |
| Metadata & kinds | [Metadata builders](../../05-metadata-agents-abstracts/builders/BOOK.md) |
| Pipelines | [Pipelines builders](../../08-pipelines/builders/BOOK.md) |
| Intelligence review | [Intelligence builders](../../10-intelligence/builders/BOOK.md) |
| Pack catalog / Magit | [Typed-store runbook](../../../documentation/magit-typed-store-runbook.md) · [sdk-usecase.magit.x12i.com](https://sdk-usecase.magit.x12i.com) |

---

*End of Agent Packs & OpX — Builders.*
