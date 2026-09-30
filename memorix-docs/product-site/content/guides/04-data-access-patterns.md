---
id: 04-data-access-patterns
title: Data Access Patterns
summary: "# Memorix Runtime Data Access Patterns **Audience:** Application, agent, connector, pipeline-step, Studio/UI, and operator-script developers choosing *which* runtime access method to use for a job."
chapters:
  - How to read this guide
  - The central decision model
  - 1. Client types and access style
  - 2. Master decision matrix
  - 3. Reading one known item (exact get)
  - 4. Reading through lists
  - 5. Exact read versus list
  - 6. Composition versus multiple gets
  - 7. Relationships versus list joins
  - 8. Abstract versus concrete access
  - 9. Metadata-defined views versus ad-hoc queries
  - 10. Direct writes and the read-modify-write loop
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/04-data-access-patterns/
    style: primary
order: 50
copyStatus: approved
source:
  - kind: book
    ref: 04-data-access-patterns
sourceHash: sha256:f8a3550449d185939207db7fb2e500ab276835d291886f121f21d559889126a5
derivedAt: 2026-07-30T15:44:32.114Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Memorix Runtime Data Access Patterns

**Audience:** Application, agent, connector, pipeline-step, Studio/UI, and operator-script developers choosing *which* runtime access method to use for a job. **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) **Complements:** [Format for…
