---
id: fail-closed
title: Fail closed on half-config
summary: Only one of selector or type id is a config error — never a soft Mode A.
kind: pillar
polarity: positive
order: 30
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Mode A needs both env vars. Mode B needs neither. Half-config fails closed so platforms cannot soft-claim a typed central catalog without completing secrets.
