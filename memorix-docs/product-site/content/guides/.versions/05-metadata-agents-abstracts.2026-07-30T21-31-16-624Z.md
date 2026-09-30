---
id: 05-metadata-agents-abstracts
title: Metadata, Agents, Abstracts & Mappings
summary: "# Metadata, Agents, Abstracts & Mappings — Developers **Audience:** Integrators authoring or consuming declarative Memorix metadata (packs, effective resolution, abstracts, mappings, custom kinds)."
chapters:
  - How to read this guide
  - The central mental model
  - 1. Packages and HTTP surface
  - 2. Pack shape (`memorix-metadata/1`)
  - 3. Agents and inheritance
  - 4. Object types and content types
  - 5. Abstracts — virtual unions only
  - 6. Mappings — deterministic transforms
  - 7. Views, writes, and the client effective-metadata pattern
  - 8. Built-in vs custom kinds
  - 9. Install and publish — never auto
  - 10. Ops narrative walkthrough
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/05-metadata-agents-abstracts/
    style: primary
order: 60
copyStatus: approved
source:
  - kind: book
    ref: 05-metadata-agents-abstracts
sourceHash: sha256:6891f11f88029912d2647fb93d91610b99d834578d4d645bef81fdbef0152182
derivedAt: 2026-07-30T15:44:32.114Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Metadata, Agents, Abstracts & Mappings — Developers

**Audience:** Integrators authoring or consuming declarative Memorix metadata (packs, effective resolution, abstracts, mappings, custom kinds). **Twin:** [Builders version](../builders/BOOK.md) **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Packages:** `@x12i/memorix-metadata`, `@x12i/memorix-metadata-runtime`, `@x12i/memorix-mapping`, `@x12i/memorix-opx-pack`, `@x12i/memorix-service`.…
