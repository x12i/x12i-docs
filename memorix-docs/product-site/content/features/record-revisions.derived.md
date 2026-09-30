---
id: record-revisions
title: Record revisions and stale-write conflicts
summary: Writes carry an expected revision; stale writers cannot overwrite newer data.
eyebrow: Concurrency
valueProps:
  - concurrency
audience:
  - humans
  - agents
order: 160
copyStatus: derived
source:
  - kind: knowledge
    ref: concepts/record-revisions
sourceHash: sha256:4c2f878df4419ff73e66f46d50675e262bc0d9537d050bd86525a9c9fa993d13
derivedAt: 2026-07-30T21:31:16.533Z
derivedBy: docify@1.4.0
status: published
---

Lost updates when concurrent writers race.
