# Building OpX — Builders

**Audience:** Studio builders installing and verifying the OpX pack on a fresh acceptance workspace.  
**Twin:** [Developers version](../developers/BOOK.md)  
**Scenario:** Fresh `sandbox*` · `agentIds: ["opx"]`.  
**Site:** [https://docs.opx.x12i.com](https://docs.opx.x12i.com)  
**Status:** Operator guide for `@x12i/memorix-opx-pack`. Live AI not required.

---

## How to read this guide

1. Understand **what a pack is** in Studio terms.
2. Run the **fresh sandbox\* install checklist** in order.
3. Confirm **Explore** results for Alex / WI-100 before calling the day done.

---

## The central idea

> **A pack is a versioned bundle of metadata + sample source data. You install it explicitly into an isolated workspace, then operate and explore.**

```text
Fresh sandbox* + agent opx
  → Design: install opx pack (confirm)
  → Operate: Memory pull from opx-source
  → Operate: pipeline green
  → Explore: composition + links for WI-100 / Alex
```

The OpX pack is for **acceptance and demos**, not for experimenting on live customer orgs.

---

## 1. Five questions every install should answer

1. Is scope a **fresh sandbox\*** with agent **`opx`**?
2. Was metadata install **explicitly confirmed**?
3. Did Memory pull from **opx-source** succeed?
4. Are pipelines green with readable artifacts?
5. Does Explore show **Alex / WI-100** as documented?

---

## 2. Operator journey

| Step | Where | Healthy signal |
|---|---|---|
| Scope | Scope bar | `sandbox*` + `opx` |
| Install | Design | Agents/types refresh after confirm |
| Pull | Operate → Memory | Raw material for employees / work-items / … |
| Pipeline | Operate → Runs | Attempts succeed |
| Explore | Explore | Composition + links |

Prefer monorepo `dev-stack` so service, Studio, and opx-source stay up together.

---

## 3. Review rules before accept

- [ ] Not on a live customer org
- [ ] Fixtures are deterministic (opx-source), not a one-off scrape
- [ ] No secrets pasted into forms — credential refs only
- [ ] Child agents (e.g. KnowX) installed only after OpX when required

---

## 4. What builders do not do

- Point acceptance at live/legacy customer orgs
- Require live AI for the OpX demo
- Treat OpX as a production dependency for remote customer apps
- Skip the confirm step on metadata install

## Related

- Developers twin for pack layout and harness commands
- Memorix Studio Operate / Explore books on docs.memorix.x12i.com
