---
id: home
kind: home
route: /
title: Home
seoTitle: "{productName} — {tagline}"
sections:
  - type: hero
    eyebrow: Descriptor-driven operational memory
    headline: "{{accent}}Memorix{{/accent}} — one kind of content about one stable subject"
    sub: Composed by recordId, navigated by four-field relationships, projected by virtual abstracts. One HTTP service, one Studio UI, revision-safe writes.
    installCommand: npm install @x12i/memorix-sdk
    installAlt: "Knowledge for agents: `npm i -D @x12i/memorix-docs`"
    tagline: Host products keep authority. Memorix owns the data contract.
    primaryCta:
      label: See features
      href: /features
    proof:
      - label: Envelope
        text: One memorix-record/2 shape for every content kind.
      - label: Scope
        text: Every request names orgId and agentIds — deliberate isolation.
      - label: Control
        text: Revision-safe writes and human-gated intelligence proposals.
    terminal:
      title: terminal
      lines:
        - text: ~ products/host
          style: dim
        - text: $ npm install @x12i/memorix-sdk
          style: cmd
        - text: OK  Capability SDK ready
          style: ok
        - text: OK  docs at docs.memorix.x12i.com
          style: ok
        - text: "next: npm i -D @x12i/memorix-docs"
          style: dim
  - type: section-intro
    id: the-story
    label: The positioning
    title: Tell the story {{accent}}before the feature list.{{/accent}}
    lead: |
      Host products need one place to store many kinds of content about the same subject,
      relate different subjects without copying neighbor payloads, and operate runs with human control.
  - type: edge-grid
    storyRef: positioning
  - type: feature-strip
    featureRefs:
      - record-revisions
      - relationship-definitions
      - sources-and-memory
  - type: stages
    command: $ memorix integrate
    items:
      - num: "01"
        name: Install metadata
        desc: Load agent packs and effective metadata for the org.
      - num: "02"
        name: Write records
        desc: Persist content through revision-safe boundaries.
      - num: "03"
        name: Relate subjects
        desc: Navigate with four-field relationship definitions.
      - num: "04"
        name: Operate
        desc: Run pipelines, review proposals, explore in Studio.
  - type: cta-banner
    title: Start with the contract.
    body: Install the Capability SDK. Read docs at docs.memorix.x12i.com. This product site publishes to memorix.x12i.com.
    badges:
      - Markdown-authored
      - Cloudflare Pages
    installCommand: npm install @x12i/memorix-sdk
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
