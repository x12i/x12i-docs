---
id: 02-runtime-data-client
title: Runtime Data Client
summary: "# Memorix Runtime Data Client Guide **Audience:** Application, connector, agent-runtime, SDK, and script authors that call Memorix through the supported service boundary."
chapters:
  - How to read this guide
  - The central mental model
  - 1. Client mental model in practice
  - 2. Connection and scope
  - 3. Metadata discovery for runtime clients
  - 4. Exact content reads
  - 5. Listing and querying
  - 6. Explicit composition
  - 7. Abstract reads
  - 8. Relationship reads
  - 9. Concrete writes
  - 10. Patch language
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/02-runtime-data-client/
    style: primary
order: 30
copyStatus: approved
source:
  - kind: book
    ref: 02-runtime-data-client
sourceHash: sha256:f3aa378d6e0a0b4a7f6fb76585e3ce8b70a9cc3c30703593f667c26c81209853
derivedAt: 2026-07-30T15:44:32.114Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Memorix Runtime Data Client Guide

**Audience:** Application, connector, agent-runtime, SDK, and script authors that call Memorix through the supported service boundary. **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) **Packages:** `@x12i/memorix-service` (sole HTTP composition root) · `@x12i/memorix-data`…
