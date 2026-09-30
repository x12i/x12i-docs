---
id: 15-connector-framework
title: Connector Framework
summary: "# Connector Framework — Developers **Audience:** Engineers authoring provider connectors with `@x12i/memorix-connector-sdk`."
chapters:
  - How to read this guide
  - The central mental model
  - 1. Packages and install
  - 2. Protocol and defineConnector
  - 3. Streams, workflow, collectStream
  - 4. Credentials and Credorix
  - 5. Host surfaces
  - 6. Reference connectors
  - 7. APS certification
  - 8. Must and must-not
  - 9. Related
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/15-connector-framework/
    style: primary
order: 160
copyStatus: approved
source:
  - kind: book
    ref: 15-connector-framework
sourceHash: sha256:6a7e41763cd4cd32f308e198533e6c980565670bc3e4eeb6c81331d909fa59fc
derivedAt: 2026-07-30T15:44:32.115Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Connector Framework — Developers

**Audience:** Engineers authoring provider connectors with `@x12i/memorix-connector-sdk`. **Twin:** [Builders version](../builders/BOOK.md) **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Packages:** `@x12i/memorix-connector-sdk@^1.1.1`, `@x12i/memorix-connector-refs@^1.0.3`, `@x12i/xml-api-helper@^1.0.0`, `@x12i/memorix-memory`, `@x12i/memorix-service`, `@x12i/credorix-client@^1.3.1`,…
