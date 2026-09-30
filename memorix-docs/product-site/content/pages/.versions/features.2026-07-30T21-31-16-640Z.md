---
id: features
kind: feature
route: /features
title: Features
navLabel: Features
sections:
  - type: page-header
    eyebrow: Features
    title: Capabilities framed as {{accent}}platform outcomes.{{/accent}}
    sub: Each feature is an MD file drawn from Memorix concepts. This page composes them.
  - type: feature-strip
    featureRefs:
      - record-revisions
      - relationship-definitions
      - sources-and-memory
      - abstracts-bindings
      - intelligence-proposals
  - type: section-intro
    label: Revisions
    title: Writes stay revision-safe
  - type: feature-body
    featureRef: record-revisions
  - type: section-intro
    label: Relationships
    title: Navigate without copying neighbors
  - type: feature-body
    featureRef: relationship-definitions
  - type: section-intro
    label: Memory
    title: Ingest sources, then promote through pipelines
  - type: feature-body
    featureRef: sources-and-memory
  - type: contract-split
    left:
      title: Safe without approval
      variant: safe
      items:
        - Read / list / traverse
        - Effective metadata inspect
        - Plan and explain
    right:
      title: Needs human approval
      variant: approval
      items:
        - Intelligence proposals
        - Destructive undo
        - Production deploy paths
copyStatus: approved
source:
  - kind: package
    ref: package.json
  - kind: readme
    ref: README.md
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:45:31.346Z
---
