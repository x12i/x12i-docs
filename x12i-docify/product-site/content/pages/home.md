---
id: home
kind: home
route: /
title: Home
seoTitle: "{productName} — {tagline}"
sections:
  - type: hero
    eyebrow: Information accessibility for x12i products
    headline: "{{accent}}Docify{{/accent}} — one content library, two surfaces"
    sub: Authors declare documentation truth once. Docify validates, indexes, renders a human site, and packs open Markdown plus an SDK for agents.
    installCommand: npm i -D @x12i/docify
    installAlt: "Knowledge dogfood: `npm i -D @x12i/docify-docs`"
    tagline: Products change naming and content only — one design system for all.
    primaryCta:
      label: See features
      href: /features
    proof:
      - label: Humans
        text: Static web with journeys, search, and a non-iframe reader.
      - label: Agents
        text: INDEX.md, SEARCH.json, packs, and createDocifySdk.
      - label: Publish
        text: Cloudflare Pages for docs and optional product mini-sites.
    terminal:
      title: terminal
      lines:
        - text: ~ my-docs
          style: dim
        - text: $ npm i -D @x12i/docify
          style: cmd
        - text: OK  docify validate .
          style: ok
        - text: OK  docify build .
          style: ok
        - text: "next: docify serve"
          style: dim
  - type: section-intro
    id: the-story
    label: The positioning
    title: Authors declare truth. {{accent}}Docify does not invent it.{{/accent}}
    lead: |
      Docify does not discover product truth by scanning application source repositories.
      Authors write concepts, guides, scenarios, and diagrams; Docify packages and presents them.
  - type: edge-grid
    storyRef: positioning
  - type: feature-strip
    featureRefs:
      - explicit-authoring
      - open-markdown
      - product-site-copy-policy
  - type: stages
    command: $ docify build .
    items:
      - num: "01"
        name: Author
        desc: Books, site-pages, knowledge Markdown, data JSON.
      - num: "02"
        name: Validate
        desc: Schemas, links, diagrams, understanding fields.
      - num: "03"
        name: Build
        desc: Bundle, web tree, open Markdown, knowledge SDK.
      - num: "04"
        name: Publish
        desc: Cloudflare Pages for docs and product mini-sites.
  - type: cta-banner
    title: Start with the contract.
    body: Install @x12i/docify. Read docs at docs.docify.x12i.com. This product site publishes to docify.x12i.com.
    badges:
      - Markdown-authored
      - Cloudflare Pages
    installCommand: npm i -D @x12i/docify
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
