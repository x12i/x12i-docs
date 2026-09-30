---
id: why
kind: why
route: /why
title: Why
navLabel: Why
sections:
  - type: page-header
    eyebrow: Why
    title: Documentation that {{accent}}humans and agents can both trust.{{/accent}}
    sub: One authoring library. Two consumption surfaces. One design system.
  - type: section-intro
    label: The gap
    title: What scanning source cannot give you
    lead: |
      Auto-generated API dumps and orphan READMEs leave agents without journeys,
      humans without a coherent site, and products without a shared brand chrome.
  - type: bullet-grid
    valueRefs:
      - explicit-authoring
      - open-markdown
  - type: before-after
    before:
      title: Before
      items:
        - Per-product theme forks
        - Docs only humans can click
        - Agents scrape HTML
    after:
      title: After
      items:
        - Shared Docify theme + web
        - Static human site + Cloudflare
        - Open Markdown packs + SDK
  - type: story-body
    storyRef: positioning
  - type: plantuml
    id: docify-dual-audience
    title: Dual audience
    textAlternative: Authors write one library; Docify emits a human web tree and an agent open-Markdown package from the same content.
    howToRead: Read top to bottom. Author content fans out to web and agent surfaces through the Docify build.
    code: |
      @startuml
      rectangle Authors
      rectangle Docify
      rectangle Humans
      rectangle Agents
      Authors --> Docify
      Docify --> Humans : dist/web
      Docify --> Agents : knowledge npm package
      @enduml
copyStatus: approved
source:
  - kind: package
    ref: package.json
  - kind: readme
    ref: README.md
status: published
approvedBy: agent
approvedAt: 2026-07-30T15:46:08.492Z
---
