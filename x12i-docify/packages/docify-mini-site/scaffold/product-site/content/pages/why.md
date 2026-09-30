---
id: why
kind: why
route: /why
title: Why
navLabel: Why
status: published
copyStatus: placeholder
sections:
  - type: page-header
    eyebrow: Why
    title: The tools are not the problem. {{accent}}The missing contract is.{{/accent}}
    sub: Buyers should leave this page understanding the pain, the wedge, and why now.

  - type: section-intro
    label: The gap
    title: What tools do not do together
    lead: List the coordination failures your product removes.

  - type: bullet-grid
    valueRefs: [deterministic, native-owners]

  - type: before-after
    before:
      title: Before
      items:
        - Tribal runbooks
        - Agents guess next steps
        - Failures without a plan artifact
    after:
      title: After
      items:
        - Shared operating plan
        - Deterministic agent contracts
        - Clear approval boundaries

  - type: story-body
    storyRef: missing-contract

  - type: plantuml
    id: contract-sequence
    title: Contract handshake
    textAlternative: Human and agent both call the product plan API; the product returns a shared plan artifact both can read before any mutation.
    howToRead: Read top to bottom. Left is the human operator; middle is the product; right is the agent.
    code: |
      @startuml
      Human -> Product: request plan
      Agent -> Product: request plan
      Product --> Human: plan artifact
      Product --> Agent: plan artifact
      @enduml
---
