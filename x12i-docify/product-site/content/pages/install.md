---
id: install
kind: install
route: /install
title: Install
navLabel: Install
sections:
  - type: page-header
    eyebrow: Install
    title: Platform CLI first. {{accent}}Product knowledge as a package.{{/accent}}
    sub: Keep install boring. Deeper how-to lives on docs.docify.x12i.com.
  - type: install-command
    command: npm i -D @x12i/docify
    alt: npm i -D @x12i/docify-docs
  - type: method-cards
    methods:
      - title: Platform CLI
        body: validate, build, serve, publish, release for any product library.
        command: npm i -D @x12i/docify
      - title: Dogfood knowledge
        body: Open Markdown + SDK for Docify itself (devDependency only).
        command: npm i -D @x12i/docify-docs
      - title: Product knowledge
        body: Each product ships its own knowledge package the same way (for example @x12i/memorix-docs).
        command: npm i -D @x12i/memorix-docs
  - type: command-table
    title: First commands
    rows:
      - command: docify init ./my-docs
        desc: Scaffold a product docs library
      - command: docify validate .
        desc: Schemas, links, diagrams
      - command: docify serve
        desc: Local human site with smoke checks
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
