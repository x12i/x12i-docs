---
id: 11-agent-packs-and-opx
title: Agent Packs & OpX
summary: "# Agent Packs & OpX — Developers **Audience:** Authors packaging metadata + fixtures for an agent, and engineers running opx acceptance."
chapters:
  - How to read this guide
  - The central mental model
  - 1. When to use the opx pack
  - 2. Pack layout
  - "3. Harness: up / down / reset / accept"
  - 4. Author a new agent pack (phased)
  - 5. Custom kinds in a pack
  - 6. Golden V2 validation
  - 7. Install into a fresh acceptance org
  - 8. Child agents and inheritance
  - 9. Decision tree
  - 10. Anti-patterns
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/11-agent-packs-and-opx/
    style: primary
order: 120
copyStatus: approved
source:
  - kind: book
    ref: 11-agent-packs-and-opx
sourceHash: sha256:71a63145bc5bfb10b5971c91e32a64396d9afab00b72cbd2d4efe3eedffa447d
derivedAt: 2026-07-30T15:44:32.115Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

**Audience:** Authors packaging metadata + fixtures for an agent, and engineers running opx acceptance. **Twin:** [Builders version](../builders/BOOK.md) **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Packages:** `@x12i/memorix-opx-pack`, `@x12i/memorix-metadata`, `@x12i/memorix-metadata-runtime`, `@x12i/memorix-format`, `@x12i/memorix-service`. **Prerequisites:** [Metadata, agents &…

1. Start with the **central mental model** — a pack is versioned metadata + fixtures + a localhost source, not a runtime dependency for customer apps. 2. Learn the **opx-pack layout**, then the **harness** (`up` / `down` / `reset` / `accept`). 3. Add **custom kinds** only when built-in descriptor families are not enough. 4. Validate **V2 goldens** before claiming acceptance. 5. Labels used throughout: - **Stored** — installed metadata items; subject records written by…
