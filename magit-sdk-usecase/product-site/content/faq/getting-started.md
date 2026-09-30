---
id: getting-started
title: Getting started
items:
  - q: What is this site?
    a: A Magit SDK use-case mini-site. Memorix is the reference embedder — not Magit product docs and not Memorix marketing.
  - q: Where do Magit secrets live?
    a: Only in the service environment (token, store selector, type id). Studio and Jobs use product HTTP and never receive those values.
  - q: What are Dev / QA / Production in Studio?
    a: Channel pointers on one Mode A Magit store — not four Magit catalogs and not Magit Authix environments on the store.
  - q: How do other teams embed Magit?
    a: Wrap Magit in a service façade, expose safe capabilities, keep secrets in env, fail closed on half-config — same pattern as MagitPackService.
  - q: What do agents install?
    a: npm i -D @x12i/magit-sdk-usecase-docs — use-case id memorix-embeds-magit-sdk.
order: 10
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---
