---
id: 03-lists-queries-pagination
title: Lists, Queries, Pagination
summary: "# Memorix Runtime Lists, Queries, Pagination & Bulk Access **Audience:** Developers whose clients retrieve or process **more than one** Memorix resource — content pages, abstract unions,…"
chapters:
  - How to read this guide
  - The central mental model
  - 1. What “list” means here
  - 2. Endpoint inventory (client-visible)
  - 3. Common list response / `pageInfo` contract
  - 4. Exact query grammar
  - 5. Field-path rules
  - 6. Missing, null, empty, and absent
  - 7. Sorting
  - 8. Cursor contract
  - 9. Pagination guarantees
  - 10. Page-size behavior
actions:
  - label: Open book
    href: https://docs.memorix.x12i.com/03-lists-queries-pagination/
    style: primary
order: 40
copyStatus: approved
source:
  - kind: book
    ref: 03-lists-queries-pagination
sourceHash: sha256:8b2f59ececb29bfef8968ff3ca24201fd977c0b120e40034a12e6428f12ce9de
derivedAt: 2026-07-30T15:44:32.114Z
derivedBy: docify@1.4.0
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---

Memorix Runtime Lists, Queries, Pagination & Bulk Access

**Audience:** Developers whose clients retrieve or process **more than one** Memorix resource — content pages, abstract unions, relationship traversals, metadata catalogs, Memory / pipeline / intelligence operational lists, batch reads, and exports. **Scenario:** Non-cyber `opx` · fresh `sandbox*` · `agentIds: ["opx"]` — see [_shared/opx-scenario.md](../../_shared/opx-scenario.md). **Site:** [https://docs.memorix.x12i.com](https://docs.memorix.x12i.com) · [Hard…
