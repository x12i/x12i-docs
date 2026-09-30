---
id: install
kind: install
route: /install
title: Install
navLabel: Install
sections:
  - type: page-header
    eyebrow: Install
    title: Knowledge pack for {{accent}}agents and CI.{{/accent}}
    sub: Humans browse this site. Agents install @x12i/magit-sdk-usecase-docs. Magit itself is an npm dependency of your service — not this pack.
  - type: install-command
    command: npm i -D @x12i/magit-sdk-usecase-docs
    alt: npx magit-sdk-usecase-docs use-case memorix-embeds-magit-sdk
  - type: method-cards
    methods:
      - title: Knowledge package
        body: Agent-readable INDEX, SEARCH, and use-case packs.
        command: npm i -D @x12i/magit-sdk-usecase-docs
      - title: Print use case
        body: Assemble the Memorix embed path as markdown.
        command: npx magit-sdk-usecase-docs use-case memorix-embeds-magit-sdk
      - title: Magit in your service
        body: Pin @x12i/magit in the service process (Memorix uses 2.14.0).
        command: npm install @x12i/magit@2.14.0
  - type: command-table
    title: First commands
    rows:
      - command: magit-sdk-usecase-docs list-use-cases
        desc: List use-case ids
      - command: magit-sdk-usecase-docs book 01-embed-as-sdk developers
        desc: Print developer book
      - command: magit-sdk-usecase-docs book 01-embed-as-sdk builders
        desc: Print builders book
copyStatus: approved
source:
  - kind: package
    ref: package.json
  - kind: readme
    ref: README.md
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---
