---
id: hard-rules-secrets
title: Hard rules for secrets
summary: Never put Magit token or storeSelector in Studio; consumer tokens use empty repoIds.
eyebrow: Safety
valueProps:
  - No secrets in browser or diagnostics
  - published=false is not healthy
  - Consumer repoIds must be empty
audience:
  - humans
  - agents
order: 40
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---

Never expose Magit token or `storeSelector` to Studio, browser, or diagnostics. Do not report `published=false` as central-catalog healthy. Consumer Authix grants use `repoIds: []` with store read-only. Product restore equals fetch payload plus install — not Magit store restore.
