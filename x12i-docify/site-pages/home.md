---
page: docs-home
route: /docs
title: x12i-docify docs
hero:
  kicker: Platform docs
  headline: x12i-docify — product site, docs, and knowledge packs for every monorepo.
  lead: Start with install — npm i -D @x12i/docify for agents, or wire @x12i/docify-* for a product library. Then pick a path below.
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
    lead: Docs of docify itself. Always a devDependency — humans just read this site.
    command: npm i -D @x12i/docify
    why:
      - Versioned platform knowledge your coding agent can pin and upgrade
      - Markdown packs + chapter indexes + agent-manifest, not scraped HTML
    notFor: Production dependencies — documentation for tools, never runtime.
  - type: trust
    items:
      - Markdown is the source of truth
      - Shared theme and web app
      - Knowledge SDKs are devDependencies
      - Agent-manifest + MD downloads
  - type: featured
    title: Featured books
    bookIds:
      - 00-platform-overview
      - 01-packages
      - 02-authoring
      - 04-for-agents
---
