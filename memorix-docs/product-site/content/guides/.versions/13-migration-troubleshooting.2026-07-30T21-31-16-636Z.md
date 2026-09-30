---
id: 13-migration-troubleshooting
title: Migration & Troubleshooting
summary: "# Migration & Troubleshooting — Developers **Audience:** Engineers migrating present → `memorix-record/2` and debugging runtime failures."
chapters:
  - How to read this guide
  - The central mental model
  - 1. Present → memorix-record/2
  - 2. `associated*` rejection (what V2 forbids)
  - 3. Validation error categories (quick)
  - 4. Failure matrix (runtime HTTP)
  - 5. Isolation & acceptance orgs
  - 6. Ops narrative migration drill (WI-100)
  - 7. Rollback and repair strategies
  - 8. Embedding migration in host tooling
  - 9. Decision tree
  - 10. Anti-patterns
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/13-migration-troubleshooting/
    style: primary
order: 140
copyStatus: approved
source:
  - kind: book
    ref: 13-migration-troubleshooting
sourceHash: sha256:08fa8e3a4a0ae2dc38d9033839019e48271837b1c0494b27f945176aa17a0dc8
derivedAt: 2026-07-30T15:44:32.115Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Migration & Troubleshooting — Developers

**Audience:** Engineers migrating present → `memorix-record/2` and debugging runtime failures. **Twin:** [Builders checklist](../builders/BOOK.md) **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Packages:** `@x12i/memorix-format`, `@x12i/memorix-service`, `@x12i/memorix-data`, `@x12i/memorix-relationships`, `@x12i/memorix-opx-pack`. **Prerequisites:** [Format for…
