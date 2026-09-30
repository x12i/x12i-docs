# Acceptance tour on the opx narrative

> **Use case id:** `builder-acceptance-opx`
> **Goal:** Walk WI-100 / employees success path in Studio without API deep-dive.
> **Audiences:** builders
> **Tags:** acceptance, opx, studio

## Reading path

1. **Platform Overview** (builders) → chapters: `5-a-short-opx-tour-what-success-looks-like`, `9-acceptance-workspace`
1. **Workflow & Studio** (builders) → chapters: `7-short-opx-tour-acceptance`
1. **Agent Packs & OpX** (builders) → chapters: `1-what-you-should-see-after-a-good-install`, `2-install-checklist-fresh-sandbox`

## From: Platform Overview — 5. A short opx tour (what success looks like)

Use subjects from the permanent narrative: employee **Alex**, work item **WI-100**, playbook **PB-2**.

1. **Design** — confirm opx metadata is installed for your `sandbox*` org.
2. **Operate** — run a Memory pull from opx-source; inspect landing of raw material.
3. **Operate** — start the relevant pipeline; watch attempts and artifacts.
4. **Explore** — open `WI-100` (or Alex); confirm composition siblings appear.
5. **Explore** — traverse relationship links; confirm you see navigation, not pasted neighbor fields.
6. **Design / Operate** — if intelligence proposed metadata, review and **explicitly** install or reject — never expect auto-install.

---

## From: Platform Overview — 9. Acceptance workspace

Always use a fresh `sandbox*` organization with agent `opx`. Never use live customer orgs for drills. See [_shared/opx-scenario.md](../../_shared/opx-scenario.md).

## From: Workflow & Studio — 7. Short opx tour (acceptance)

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

## From: Agent Packs & OpX — 1. What you should see after a good install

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

## From: Agent Packs & OpX — 2. Install checklist (fresh `sandbox*`)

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

## Also see

- **Building Pipelines** (`08-pipelines`) — Pipeline definition, step kinds, AI fail-closed, operations, and the complete opx tutorial.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
