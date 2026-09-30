---
id: 01-embed-as-sdk
title: Embed Magit as an SDK
summary: Memorix reference — MagitPackService, Mode A/B, channels, and hard secret rules.
chapters:
  - The central mental model
  - Why Magit
  - How Memorix embeds
  - Mode A and B
  - Channels and release sets
  - Hard rules
  - Map for other SDKs
actions:
  - label: Open developers book
    href: /guides
    style: primary
order: 10
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Wrap `@x12i/magit` in a service façade. Expose product HTTP for pack, catalog, and channels. Keep Magit tokens and store selectors out of Studio and Jobs. Use Mode A for typed store plus channels; Mode B when neither store env is set.
