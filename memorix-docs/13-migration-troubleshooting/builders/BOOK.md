# Migration & Troubleshooting — Builders

**Audience:** Studio operators diagnosing issues and preparing a clean escalate packet. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense operator checklist. Deterministic fixtures preferred.

---

## How to read this guide

1. Run **quick checks** before escalating.
2. Learn the **stale conflict** and **unresolved link** patterns you will see in Explore.
3. When you escalate, send the **packet** — not just “it broke.”
4. Migration mechanics (CLI present → v2) live in the [developers twin](../developers/BOOK.md).

---

## The central idea

> **Most Studio failures are scope, install, revision, or missing targets — not “Mongo is wrong.” Fix the layer you can see; escalate with evidence.**

![Stale conflict](../screenshots/17-stale-conflict.png)

```text
Scope bar OK?
 → Metadata installed?
 → Memory pull OK?
 → Pipeline artifact readable?
 → Explore subject + revision?
 → Escalate with packet
```

---

## 1. Quick checks (in order)

1. **Scope bar** — fresh `sandbox*` + agent `opx`? (Wrong org looks like “data vanished.”)
2. **Metadata installed** for this agent? (Empty types → Design install.)
3. **Memory pull** succeeded? (No raw → pipelines cannot promote.)
4. **Pipeline failure** — open Failures + Artifacts (readable context?).
5. **Stale edit** — refresh subject, re-apply change, save again (exact revision).
6. **Relationship unresolved** — is the target subject present? Rebuild/verify from Operate if definitions exist.
7. **Intelligence** — did you expect a proposal to change types without install? It will not.
8. **Discriminator** — analysis/decision missing a type label? Supply it or use the defaulted form.

If all eight look healthy and the product still misbehaves, escalate with the packet below.

---

## 2. Stale conflicts (what you should do)

When Explore/Workflow save fails because someone else (or you in another tab) saved first:

1. Read the conflict message — do not force-overwrite.
2. Refresh the subject.
3. Re-apply **your** intent on the latest revision.
4. Save again.

This is normal optimistic concurrency — not a broken database.

---

## 3. Composition and relationships (visual tells)

| You see | Meaning | Action |
|---|---|---|
| Several siblings on WI-100 | Composition — healthy | Edit the right sibling (workflow vs snapshot) |
| Link with missing target label / unresolved | Target content absent or stale definition | Create/fix target or Operate → relationship verify/rebuild |
| Nested “associated employee” blob inside a snapshot | **Wrong model** | Screenshot + escalate — should be a link + expansion |
| Abstract People list | Virtual union | Writes still go to concrete employee/contractor |

---

## 4. Symptom → where to click

| Symptom | Studio area | Likely next step |
|---|---|---|
| Empty types / agents | Design | Explicit metadata install |
| Proposal didn’t change anything | Design | Review → **install** or reject (by design) |
| Pull failed / quarantine | Operate → Memory | Fix source/credentialRef; re-pull |
| Step failed | Operate → Failures / Artifacts | Read artifact; fix mapping/service; retry |
| Save conflict | Explore | Refresh + retry |
| Link missing | Operate → Relationships | Verify/rebuild definition |
| Wrong tenant’s subjects | Scope bar | Fix org / agents |

---

## 5. Isolation rules builders enforce

- Acceptance and drills: **fresh `sandbox*`** only.
- Agent: **`opx`** unless your pack documents otherwise.
- Never practice destructive installs on live customer orgs.
- Prefer re-running fixtures over asking engineering to “just patch storage.”

---

## 6. Escalate packet (copy/paste)

Send this block to developers:

```text
Org id: sandbox________
Agent ids: ops
Subject id: (e.g. wi-100 / employee-10)
Content type: (e.g. workflow / snapshots)
Revision seen: ________
Screen: Design / Operate / Explore → ________
Error text: ________
HTTP status if known: ________
Memory pull run: ________
Pipeline run/attempt: ________
Artifact id: ________
Deterministic fixtures (opx-source)? yes / no
Screenshot: attached (scope bar + error)
What I already tried:
 - [ ] scope bar
 - [ ] metadata install
 - [ ] refresh + retry save
 - [ ] opened failure artifact
```

Without org, agents, and a screenshot of the scope bar, debugging starts blind.

---

## 7. Decision tree

```text
Data missing?
└─ Scope → install → Memory → pipeline → Explore

Save failed?
└─ Stale? refresh+retry · else capture status + packet

Links wrong?
└─ Target exist? · Operate verify/rebuild · no nested copies

Types didn’t change after intelligence?
└─ Expected — install explicitly or reject

Still stuck?
└─ Escalate packet (section 6)
```

---

## 8. Anti-patterns

| Anti-pattern | Why it hurts | Do this instead |
|---|---|---|
| Escalate with only “broken” | No reproduction | Packet above |
| Retry without reading artifacts | Hides cause | Operate → Artifacts first |
| Install speculative proposals on shared orgs | Drift | Fresh `sandbox*` |
| Ask for Mongo edits | Violates product rules | Data plane / rebuild |
| Ignore unresolved and invent targets | False graph | Fix targets or leave unresolved visible |

---

## 9. Next

| Track | Link |
|---|---|
| Migrate CLI / failure matrix | [Developers twin](../developers/BOOK.md) |
| Studio IA | [Workflow & Studio builders](../../09-workflow-and-studio/builders/BOOK.md) |
| OpX pack checklist | [Agent packs builders](../../11-agent-packs-and-opx/builders/BOOK.md) |
| Intelligence review | [Intelligence builders](../../10-intelligence/builders/BOOK.md) |
| Format mental model | [Format builders](../../01-format-for-dummies/builders/BOOK.md) |

---

*End of Migration & Troubleshooting — Builders.*
