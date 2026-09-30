---
id: why
kind: why
route: /why
title: Why
navLabel: Why
sections:
  - type: page-header
    eyebrow: Why
    title: Hosts need one place for {{accent}}many kinds of content about one subject.{{/accent}}
    sub: Memorix answers that with one envelope, one HTTP service, and one Studio UI.
  - type: section-intro
    label: The gap
    title: What hosts invent without a platform
    lead: |
      Without a shared contract, every product reinvents list columns, write shapes,
      relationship copies, and operational ledgers — then agents guess the next step.
  - type: bullet-grid
    valueRefs:
      - record-revisions
      - resolved-unresolved
  - type: before-after
    before:
      title: Before
      items:
        - Flattened subject blobs
        - Copied neighbor payloads
        - Writes without revision safety
    after:
      title: After
      items:
        - One kind of content per subject
        - Four-field relationships
        - Revision-safe writes + human control
  - type: story-body
    storyRef: positioning
  - type: plantuml
    id: memorix-mental-model
    title: Subject and content
    textAlternative: A stable subject holds multiple content kinds; relationships link subjects; abstracts project unified views at read time.
    howToRead: Read left to right. Subject is the stable id; content kinds attach; relationships point to neighbors; abstracts compose views.
    code: |
      @startuml
      rectangle Subject as S
      rectangle "snapshot" as C1
      rectangle "workflow" as C2
      rectangle "analysis" as C3
      S --> C1
      S --> C2
      S --> C3
      @enduml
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
