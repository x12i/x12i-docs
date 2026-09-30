# Review intelligence proposals in Studio

> **Use case id:** `studio-review-intelligence`
> **Goal:** Accept evidence, reject bad proposals, install only deliberately.
> **Audiences:** builders
> **Tags:** studio, intelligence

## Reading path

1. **Structural Intelligence** (builders) → chapters: `1-where-in-studio`, `2-what-good-evidence-looks-like`, `3-review-reject-install-checklist`

## From: Structural Intelligence — 1. Where in Studio

| Need | Go to |
|---|---|
| Run / inspect profiling | Operate → intelligence runs (and related artifacts) |
| Read a proposal | Design → intelligence proposals |
| Install after approval | Design → metadata install / publish |
| Confirm it took effect | Design → effective types / agents · Explore lists |

Scope bar first: fresh `sandbox*` + agent `opx`. Never rehearse installs on live customer orgs.

---

## From: Structural Intelligence — 2. What “good evidence” looks like

Ask before installing:

1. Were samples **deterministic** (opx fixtures) or a one-off scrape?
2. Does the proposal explain **paths / types / cardinality**, or only vague labels?
3. Is anything marked **insufficient evidence** or **rejected by validation**?
4. Does compare-against-opx show a **small, understandable** diff?
5. Will this change writers/readers for Alex / WI-100 in ways you can explain?

If you cannot answer those, **reject** (or request more fixtures). Rejection is a successful outcome.

---

## From: Structural Intelligence — 3. Review → reject → install checklist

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

## Also see

- **Metadata, Agents, Abstracts & Mappings** (`05-metadata-agents-abstracts`) — Agents, OT/CT, virtual abstracts, mappings, install/publish — never auto-install from intelligence.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
