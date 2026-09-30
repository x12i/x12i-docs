---
id: 09-workflow-and-studio
title: Workflow & Studio
summary: "# Workflow & Studio — Developers **Audience:** Integrators calling workflow APIs or embedding Studio-adjacent host clients."
chapters:
  - How to read this guide
  - The central mental model
  - 1. Studio constraint (service-only UI)
  - 2. Design · Operate · Explore (developer map)
  - 3. Scope bar ≡ HTTP headers
  - 4. Workflow is sibling content
  - 5. Workflow HTTP (`/api/workflow`)
  - "6. Ops narrative: WI-100 workflow edit"
  - 7. Embedding guidance for host apps
  - 8. Relation to data plane and OpenAPI
  - 9. Decision tree
  - 10. Anti-patterns
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/09-workflow-and-studio/
    style: primary
order: 100
copyStatus: approved
source:
  - kind: book
    ref: 09-workflow-and-studio
sourceHash: sha256:833c82027a98500476c4f6e4bbf1d2f969e0cd6e8afb1c32461f28b8f9b58924
derivedAt: 2026-07-30T15:44:32.114Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

**Audience:** Integrators calling workflow APIs or embedding Studio-adjacent host clients. **Twin:** [Builders version](../builders/BOOK.md) — **primary** Studio operator guide. **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Packages:** `@x12i/memorix-studio`, `@x12i/memorix-service`, `@x12i/memorix-format`, `@x12i/memorix-data`. **Prerequisites:** [Platform…

1. Start with the **central mental model** — Studio is a service-only UI; workflow is ordinary sibling content. 2. Work chapters in order. HTTP embedding assumes you already know V2 envelopes and scope headers. 3. Labels used throughout: - **Stored** — workflow (and other) subject content behind `/api/workflow` and `/api/data` - **Virtual / calculated** — composition, abstract lists, relationship expansion in Explore - **Operational** — pipeline runs, memory pulls, ledgers…
