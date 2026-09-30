---
id: install
kind: install
route: /install
title: Install
navLabel: Install
sections:
  - type: page-header
    eyebrow: Install
    title: Capability SDK first. {{accent}}Knowledge SDK for agents.{{/accent}}
    sub: Keep install boring. Deeper runbooks live on docs.memorix.x12i.com.
  - type: install-command
    command: npm install @x12i/memorix-sdk
    alt: npm i -D @x12i/memorix-docs
  - type: method-cards
    methods:
      - title: Capability SDK
        body: Primary developer entry — pipelines, workers, authoring.
        command: npm install @x12i/memorix-sdk
      - title: Knowledge package
        body: Open Markdown + SDK for agents and tooling (devDependency only).
        command: npm i -D @x12i/memorix-docs
      - title: HTTP service
        body: Sole API surface when you run memorix-service.
        command: npm install @x12i/memorix-service
  - type: command-table
    title: First steps
    rows:
      - command: npm install @x12i/memorix-sdk
        desc: Productized integration path
      - command: npm i -D @x12i/memorix-docs
        desc: Agent knowledge package
      - command: open https://docs.memorix.x12i.com
        desc: Human docs site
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
