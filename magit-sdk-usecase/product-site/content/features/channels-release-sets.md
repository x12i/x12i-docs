---
id: channels-release-sets
title: Channels and release sets
summary: Channel pointers and immutable multi-package sets live on one Mode A store — not CI/CD or store environments.
eyebrow: Catalog
valueProps:
  - Package channel → one kind/id version
  - Release set → immutable member list
  - Promote moves pointers; install is separate
audience:
  - humans
  - agents
order: 30
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Dev / QA / Staging / Production in Studio map to Magit channel names on the same typed store. Magit Authix still has repo environments for tokens; stores have no environments. Promote updates catalog pointers; org install is a Memorix product step.
