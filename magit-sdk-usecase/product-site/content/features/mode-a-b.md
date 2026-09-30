---
id: mode-a-b
title: Mode A and Mode B
summary: Both store selector and type id enable Mode A; neither is Mode B; half-config fails closed.
eyebrow: Config
valueProps:
  - Mode A — typed global store + channels
  - Mode B — flat FR-CPS path
  - Half-config is a hard error
audience:
  - humans
  - agents
order: 20
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Mode A requires `MAGIT_PACKAGE_STORE_SELECTOR` and `MAGIT_PACKAGE_TYPE_ID` together. Mode B uses neither. Setting only one fails closed. Channels and release sets require Mode A. Capabilities expose flags without secrets.
