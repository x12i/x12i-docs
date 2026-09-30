---
page: getting-started
route: /getting-started
title: Getting started
hero:
  headline: Getting started
  lead: Humans — follow the journey. Agents & tooling — install the knowledge package. One page, one next click.
  ctas:
    - label: Open the journey
      href: /journey
      variant: primary
    - label: Browse the catalog
      href: /catalog
      variant: link
sections:
  - type: install
    title: For agents & tooling
    lead: Memorix docs knowledge SDK. Always a devDependency — humans just read the site.
    command: npm i -D @x12i/memorix-docs
    why:
      - Versioned Memorix truth your coding agent can pin and upgrade
      - Markdown packs, chapter indexes, and use-case packs — not scraped HTML
      - Typed helpers (listUseCases, getBookMarkdown) instead of hallucinated paths
    when: You wire an AI agent, CI check, or tooling that needs Memorix knowledge.
    notFor: Production dependencies — this is documentation for tools, never runtime.
  - type: tutorials
    title: Start book — chapters
    lead: Installation, scope, best-practice pipeline order, and the hands-on tutorials to the core loop.
    bookId: 14-getting-started-and-tutorials
    audience: developers
  - type: note
    title: Hard rules
    body: Fresh sandbox* orgs + agent opx for drills — never live customer orgs. See HARD-RULES.md in the monorepo before shipping anything against Memorix.
---
