---
id: server-facade
title: Server-only Magit façade
summary: Memorix Service wraps @x12i/magit; Studio and Jobs call product HTTP only.
eyebrow: Embed
valueProps:
  - MagitPackService holds selector and token
  - Product routes for pack, catalog, channels
  - No Magit import in browser apps
audience:
  - humans
  - agents
order: 10
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Memorix embeds Magit in `MagitPackService` inside memorix-service. Studio Packages, Jobs, and Playground use `/api/catalog` and `/api/metadata/packages/*` — never Magit tokens or `storeSelector` in the UI.
