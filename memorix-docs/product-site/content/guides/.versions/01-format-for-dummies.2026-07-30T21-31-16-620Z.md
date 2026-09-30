---
id: 01-format-for-dummies
title: Format for Dummies
summary: "# Memorix Format for Dummies **Audience:** Developers integrating solutions that read/write `memorix-record/2`."
chapters:
  - How to read this guide
  - The central explanation
  - 1. Memorix in five minutes
  - 2. Anatomy of `memorix-record/2`
  - 3. Subject identity and `recordId`
  - 4. Object type, content type, and data category
  - 5. The `concept` bucket
  - 6. The `.data` bucket
  - 7. `_system`, timestamps, and provenance
  - 8. Revision and safe writes
  - "9. Composition: same subject, different content"
  - 10. Discriminated content instances
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/01-format-for-dummies/
    style: primary
order: 20
copyStatus: approved
source:
  - kind: book
    ref: 01-format-for-dummies
sourceHash: sha256:8286b89ba3892c8d0a6637be20d7d7a5dbdec863e13e96523ed991bb07574a51
derivedAt: 2026-07-30T15:44:32.113Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

**Audience:** Developers integrating solutions that read/write `memorix-record/2`. **Twin:** [Builders version](../builders/BOOK.md) **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard rules](../../HARD-RULES.md) **Status:** Present-tense product documentation for the frozen `memorix-record/2` envelope.

1. Start with the **central explanation** below — everything else builds from it. 2. Work chapters in order; later chapters assume earlier ones. 3. Labels used throughout: - **Stored** — persisted subject content or relationship links - **Virtual / calculated** — composed, expanded, or projected at read time - **Operational** — runs, ledgers, artifacts, quarantines (not ordinary subject content) 4. Mongo storage keys and `_id` appear only as *internal* concerns — never as…
