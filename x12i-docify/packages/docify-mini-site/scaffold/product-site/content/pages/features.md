---
id: features
kind: feature
route: /features
title: Features
navLabel: Features
status: published
copyStatus: placeholder
sections:
  - type: page-header
    eyebrow: Features
    title: Capabilities framed as {{accent}}business outcomes.{{/accent}}
    sub: Each feature is an MD file. This page composes them.

  - type: feature-strip
    featureRefs: [safe-defaults, clear-contract, agent-ready]

  - type: section-intro
    label: Safe defaults
    title: Safety is the default path
  - type: feature-body
    featureRef: safe-defaults

  - type: section-intro
    label: Contract
    title: One contract across your tools
  - type: feature-body
    featureRef: clear-contract

  - type: section-intro
    label: Agents
    title: Built for agents. Trusted by humans.
  - type: feature-body
    featureRef: agent-ready
  - type: contract-split
    left:
      title: Safe without approval
      variant: safe
      items:
        - Read-only status
        - Plan emission
        - Search and explain
    right:
      title: Needs human approval
      variant: approval
      items:
        - Publish / deploy
        - Destructive undo
        - External account changes
---
