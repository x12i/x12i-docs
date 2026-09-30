---
id: why
kind: why
route: /why
title: Why
navLabel: Why
sections:
  - type: page-header
    eyebrow: Why
    title: Need a catalog without {{accent}}building a registry.{{/accent}}
    sub: Memorix needed publish-once / install-many for metadata packages. Magit supplies the typed store; Memorix supplies the product façade.
  - type: section-intro
    label: The gap
    title: What a custom registry would cost
    lead: Duplicate storage, auth, and promotion logic — or soft-claim “central” while packs stay local-only.
  - type: bullet-grid
    valueRefs:
      - core-promise
      - selector-capability
      - fail-closed
  - type: before-after
    before:
      title: Without Magit as SDK
      items:
        - Build or fake a central registry
        - Put tokens or selectors in Studio
        - Confuse Authix envs with catalog channels
    after:
      title: Memorix embed
      items:
        - Typed Magit store + secret selector
        - MagitPackService server-only
        - Channels and release sets as pointers
  - type: story-body
    storyRef: positioning
  - type: plantuml
    id: embed-sequence
    title: Secret stays in the service
    textAlternative: Studio calls Memorix HTTP; Memorix Service opens Magit with env secrets; Magit returns packages; Service returns safe payloads to Studio.
    howToRead: Top to bottom. Left Studio, middle Memorix Service, right Magit.
    code: |
      @startuml
      Studio -> Service: GET /api/metadata/packages/capabilities
      Service --> Studio: Mode A/B flags (no secrets)
      Studio -> Service: pack / promote / resolve
      Service -> Magit: storeSelector + typeId from env
      Magit --> Service: versions / channels
      Service --> Studio: product JSON (redacted)
      @enduml
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---
