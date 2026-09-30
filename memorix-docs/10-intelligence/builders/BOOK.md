# Structural Intelligence — Builders

**Audience:** Studio builders reviewing structural profiles and metadata proposals. 
**Twin:** [Developers version](../developers/BOOK.md) 
**Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). 
**Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) 
**Status:** Present-tense operator documentation. Deterministic fixtures first — live AI optional.

---

## How to read this guide

1. Memorize the **one sentence rule**: intelligence suggests; you install.
2. Learn the **profile → propose → review → install/reject** loop.
3. Use the **ops drill** on a fresh `sandbox*` workspace.
4. Escalate thin or confusing proposals — do not install “to see what happens” on a shared org.

---

## The central idea

> **Intelligence profiles structure and proposes metadata. It never silently changes what your org runs.**

![Intelligence proposal](../screenshots/18-intelligence-proposal.png)

```mermaid
flowchart LR
 Profile[Profile samples] --> Propose[Proposal]
 Propose --> Review[You review evidence]
 Review -->|strong| Install[Explicit install]
 Review -->|thin / wrong| Reject[Reject / revise samples]
```

| Stage | Your job |
|---|---|
| Profile | Confirm samples are the right opx fixtures (Alex, WI-100, …) |
| Proposal | Read evidence — paths, cardinality, overlap — not just titles |
| Compare | Diff against the approved opx pack when offered |
| Install | Explicit Design → install/publish with confirmation |
| Reject | Leave effective metadata unchanged |

---

## 1. Where in Studio

| Need | Go to |
|---|---|
| Run / inspect profiling | Operate → intelligence runs (and related artifacts) |
| Read a proposal | Design → intelligence proposals |
| Install after approval | Design → metadata install / publish |
| Confirm it took effect | Design → effective types / agents · Explore lists |

Scope bar first: fresh `sandbox*` + agent `opx`. Never rehearse installs on live customer orgs.

---

## 2. What “good evidence” looks like

Ask before installing:

1. Were samples **deterministic** (opx fixtures) or a one-off scrape?
2. Does the proposal explain **paths / types / cardinality**, or only vague labels?
3. Is anything marked **insufficient evidence** or **rejected by validation**?
4. Does compare-against-opx show a **small, understandable** diff?
5. Will this change writers/readers for Alex / WI-100 in ways you can explain?

If you cannot answer those, **reject** (or request more fixtures). Rejection is a successful outcome.

---

## 3. Review → reject → install checklist

### Review

- [ ] Scope is `sandbox*` + `opx`
- [ ] Proposal id / timestamp recorded
- [ ] Evidence section opened (not only summary chips)
- [ ] Compare against approved `opx` (when available)
- [ ] AI-only suggestions flagged as untrusted extras

### Reject when

- Evidence is thin or contradictory
- Diff invents cyber/vendor vocabulary into the permanent opx narrative
- Validation already rejected the draft
- You are on the wrong org / agent set
- Someone asks you to “just apply” without reading

### Install only when

- [ ] Human review completed
- [ ] Explicit install/publish confirmation clicked
- [ ] Effective metadata refreshed afterward
- [ ] Explore still shows expected subjects (smoke check WI-100 / Alex)

Install is a **different** action from “generate proposal.” If Studio ever conflates them, treat that as a defect.

---

## 4. Air-gapped / no-AI demos

Acceptance demos must work **without** model credentials:

1. Use opx-pack fixtures / Memory pull from localhost opx-source.
2. Run profile + proposal with heuristics only.
3. Show insufficient-evidence honestly if samples are too small.
4. Install only a reviewed, validated draft (often: stick with the shipped opx pack).

Live AI is optional sugar — never a gate.

---

## 5. Short opx tour

1. Fresh `sandbox*` + agent `opx`.
2. Ensure baseline opx metadata is installed.
3. Operate: pull or load employee / work-item samples.
4. Run structural profile for `employees` (and/or `work-items`).
5. Open the proposal in Design — read evidence.
6. Compare to ops; reject anything thin.
7. If approving a deliberate draft: **explicit install**.
8. Explore: confirm lists/types match expectation; WI-100 composition still healthy.

---

## 6. Decision tree

```text
Did types change after “Generate proposal”?
├─ Yes → unexpected — stop; file bug (auto-install)
└─ No → correct; continue review

Is evidence insufficient?
└─ Reject / gather fixtures — do not install

Is this a live customer org?
└─ Stop. Move to fresh sandbox*

Do I only need the shipped opx pack?
└─ Install ops explicitly — skip speculative proposals
```

---

## 7. Anti-patterns

| Anti-pattern | Why it hurts | Do this instead |
|---|---|---|
| Install to “see what happens” | Pollutes shared metadata | Fresh `sandbox*` + reject thin drafts |
| Trust AI wording over evidence | Wrong gate | Read structural evidence |
| Expect intelligence to write records | Wrong boundary | Pipelines / Explore edits |
| Require live AI for a demo | Fragile / air-gap fail | Deterministic fixtures |
| Skip compare against ops | Surprise diffs | Always compare when offered |

---

## 8. Escalate packet

If a proposal looks wrong or install fails, send developers:

- Org id (`sandbox*`) and agent ids
- Proposal id / compare output
- Whether AI was enabled
- Screenshot of proposal evidence
- Whether baseline opx pack was already installed

---

## 9. Next

| Track | Link |
|---|---|
| APIs / package boundaries | [Developers twin](../developers/BOOK.md) |
| Studio IA | [Workflow & Studio builders](../../09-workflow-and-studio/builders/BOOK.md) |
| Metadata install | [Metadata builders](../../05-metadata-agents-abstracts/builders/BOOK.md) |
| OpX pack install checklist | [Agent packs builders](../../11-agent-packs-and-opx/builders/BOOK.md) |
| “Did nothing” / conflicts | [Troubleshooting builders](../../13-migration-troubleshooting/builders/BOOK.md) |

---

*End of Structural Intelligence — Builders.*
