---
id: install
kind: install
route: /install
title: Install
navLabel: Install
status: published
copyStatus: placeholder
sections:
  - type: page-header
    eyebrow: Install
    title: One install. {{accent}}Everything included.{{/accent}}
    sub: Keep install boring. Link deeper runbooks to the docs surface.

  - type: install-command
    command: npm install -g @acme/acme
    alt: "npx @acme/acme@latest"

  - type: method-cards
    methods:
      - title: Global CLI
        body: Best for humans on a laptop.
        command: npm install -g @acme/acme
      - title: Project devDependency
        body: Best for CI and agents pinned to a version.
        command: npm i -D @acme/acme
      - title: NPX
        body: Try without installing.
        command: npx @acme/acme@latest status

  - type: command-table
    title: First commands
    rows:
      - { command: "acme status", desc: "Read-only detection" }
      - { command: "acme plan", desc: "Emit the operating plan" }
      - { command: "acme --help", desc: "Full command surface" }
---
