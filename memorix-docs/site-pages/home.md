---
page: docs-home
route: /docs
title: Memorix docs
hero:
  kicker: Memorix ebooks
  headline: Memorix — descriptor-driven data platform. One record format. One service. One Studio.
  lead: Start with install — npm i -D @x12i/memorix-docs for agents. Then learn Memorix for integrators (APIs & packages) or builders (Studio).
  ctas:
    - label: Getting started
      href: /getting-started
      variant: primary
    - label: Follow the journey
      href: /journey
      variant: secondary
    - label: Browse use cases
      href: /use-cases
      variant: link
    - label: Catalog
      href: /catalog
      variant: link
sections:
  - type: install
    title: Install for agents & tooling
    lead: Memorix docs knowledge SDK. Always a devDependency — humans just read this site.
    command: npm i -D @x12i/memorix-docs
    why:
      - Versioned Memorix knowledge your coding agent can pin and upgrade
      - Markdown packs + chapter indexes + agent-manifest, not scraped HTML
    notFor: Production dependencies — documentation for tools, never runtime.
  - type: trust
    items:
      - One frozen record shape for every subject
      - Links between subjects — never copied neighbor data
      - Unified lists like People are views, not extra databases
      - Every write goes through Memorix Service — never Mongo by hand
  - type: featured
    title: Featured books
    bookIds:
      - 14-getting-started-and-tutorials
      - 00-platform-overview
      - 01-format-for-dummies
      - 15-connector-framework
      - 09-workflow-and-studio
---
