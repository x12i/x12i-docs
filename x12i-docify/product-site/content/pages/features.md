---
id: features
kind: feature
route: /features
title: Features
navLabel: Features
sections:
  - type: page-header
    eyebrow: Features
    title: Capabilities framed as {{accent}}accessibility outcomes.{{/accent}}
    sub: Each feature is an MD file drawn from Docify concepts. This page composes them.
  - type: feature-strip
    featureRefs:
      - explicit-authoring
      - open-markdown
      - guide-vs-scenario
      - product-site-copy-policy
  - type: section-intro
    label: Authoring
    title: Authors declare truth; Docify packages it
  - type: feature-body
    featureRef: explicit-authoring
  - type: section-intro
    label: Agents
    title: Open Markdown is a first-class surface
  - type: feature-body
    featureRef: open-markdown
  - type: section-intro
    label: Product sites
    title: Business-value mini-sites with an approval gate
  - type: feature-body
    featureRef: product-site-copy-policy
  - type: contract-split
    left:
      title: Safe without approval
      variant: safe
      items:
        - validate / build / serve
        - Local product-site preview
        - Derive and review drafts
    right:
      title: Needs human approval
      variant: approval
      items:
        - product-site publish
        - Cloudflare production deploy
        - npm release publish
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
