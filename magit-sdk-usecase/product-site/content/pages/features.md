---
id: features
kind: feature
route: /features
title: Features
navLabel: Features
sections:
  - type: page-header
    eyebrow: Features
    title: Patterns from the {{accent}}Memorix embed.{{/accent}}
    sub: Each capability below is documented in the Embed Magit as an SDK book — no invented SLAs.
  - type: feature-strip
    featureRefs:
      - server-facade
      - mode-a-b
      - channels-release-sets
      - hard-rules-secrets
      - knowledge-package
  - type: section-intro
    label: Façade
    title: Magit stays behind the service
  - type: feature-body
    featureRef: server-facade
  - type: section-intro
    label: Modes
    title: Mode A typed store or Mode B flat
  - type: feature-body
    featureRef: mode-a-b
  - type: section-intro
    label: Promotion
    title: Channels and release sets
  - type: feature-body
    featureRef: channels-release-sets
  - type: section-intro
    label: Safety
    title: Hard rules for secrets
  - type: feature-body
    featureRef: hard-rules-secrets
  - type: section-intro
    label: Agents
    title: Knowledge pack for integrators
  - type: feature-body
    featureRef: knowledge-package
  - type: contract-split
    left:
      title: Safe without Magit credentials
      variant: safe
      items:
        - Capabilities flags
        - Catalog list / resolve via product HTTP
        - Install into org (product fetch + install)
    right:
      title: Service secrets only
      variant: approval
      items:
        - MAGIT_TOKEN
        - MAGIT_PACKAGE_STORE_SELECTOR
        - MAGIT_PACKAGE_TYPE_ID
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---
