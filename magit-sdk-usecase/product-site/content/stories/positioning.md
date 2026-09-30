---
id: positioning
kind: positioning
title: Why Magit as an SDK
summary: Magit is publish-once / install-many for metadata; Memorix wraps it so UIs never hold secrets.
highlights:
  - title: Why it exists
    body: Need a central durable catalog without building a second registry.
  - title: What is different
    body: Discovery by secret storeSelector; MagitPackService is server-only.
  - title: What you get
    body: Mode A/B gating, channels, release sets, and hard redaction rules.
order: 10
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Memorix treats Magit as the packaging SDK for metadata packages. The typed global store is addressed by a selector you must already hold. Product UIs call Memorix HTTP; Magit credentials stay in service env.
