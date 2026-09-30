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
    lead: This platform’s docs knowledge SDK. Always a devDependency — humans just read the site.
    command: npm i -D @x12i/docify-docs
    commands:
      - label: Framework CLI (authoring / validate / publish)
        command: npm i -D @x12i/docify
      - label: Platform packages (wire a product docs library)
        command: npm i @x12i/docify-core @x12i/docify-theme @x12i/docify-render @x12i/docify-export @x12i/docify-sdk @x12i/docify-web
    why:
      - Open Markdown, INDEX.md, SEARCH.json, and packs — not SDK-only knowledge
      - Versioned platform truth your coding agent can pin and upgrade
      - Typed helpers (listConcepts, getGuide, searchKnowledge, getBookMarkdown)
    when: You wire an AI agent, CI check, or tooling that needs docify knowledge.
    notFor: Production dependencies — this is documentation for tools, never runtime.
  - type: tutorials
    title: Start book — chapters
    lead: Installation, getting started, best-practice authoring order, and hands-on tutorials.
    bookId: 06-getting-started-and-tutorials
    audience: developers
  - type: note
    title: Reference implementation
    body: memorix-docs/ ships @x12i/memorix-docs (npm i -D). This x12i-docify tree is the platform documenting itself — install @x12i/docify.
---
