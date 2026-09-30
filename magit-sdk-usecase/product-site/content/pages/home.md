---
id: home
kind: home
route: /
title: Home
seoTitle: "{productName} — {tagline}"
sections:
  - type: hero
    eyebrow: Magit · reference SDK embed
    headline: "{{accent}}Memorix{{/accent}} shows how to embed Magit as an SDK"
    sub: Publish-once metadata packages behind a service façade. Studio and Jobs call product HTTP only — never Magit tokens or store selectors.
    installCommand: npm i -D @x12i/magit-sdk-usecase-docs
    installAlt: Read the embed guide on this site — books under Embed Magit as an SDK.
    tagline: Magit owns the typed store. Your service owns the product API.
    primaryCta:
      label: Why Magit
      href: /why
    proof:
      - label: Server-only
        text: MagitPackService holds selector and token; UIs stay HTTP-only.
      - label: Mode A / B
        text: Both store env vars, or neither — half-config fails closed.
      - label: Channels
        text: Dev→Production are channel pointers on one store, not four catalogs.
    terminal:
      title: terminal
      lines:
        - text: ~ memorix-service
          style: dim
        - text: "$ # Mode A — both secrets set"
          style: cmd
        - text: OK  capabilities → typedStore true
          style: ok
        - text: OK  Studio never sees selector
          style: ok
        - text: "next: npm i -D @x12i/magit-sdk-usecase-docs"
          style: dim
  - type: section-intro
    id: the-story
    label: The positioning
    title: Publish once. {{accent}}Install many.{{/accent}}
    lead: |
      Magit is to Memorix metadata packages what npm is to JavaScript — with discovery by secret selector,
      not a public registry name. Memorix wraps that SDK so product UIs never hold Magit credentials.
  - type: edge-grid
    storyRef: positioning
  - type: feature-strip
    featureRefs:
      - server-facade
      - mode-a-b
      - channels-release-sets
  - type: stages
    command: $ embed magit like memorix
    items:
      - num: "01"
        name: Wrap Magit
        desc: Depend on @x12i/magit in the service only.
      - num: "02"
        name: Gate Mode A/B
        desc: Selector + typeId together, or neither.
      - num: "03"
        name: Expose HTTP
        desc: Capabilities, pack, channels — no secrets in JSON.
      - num: "04"
        name: Keep UIs safe
        desc: Studio/Jobs call your APIs; install is product-side.
  - type: cta-banner
    title: Start from the Memorix embed.
    body: Install the knowledge pack for agents. Publish this mini-site to sdk-usecase.magit.x12i.com.
    badges:
      - Markdown-authored
      - Cloudflare Pages
    installCommand: npm i -D @x12i/magit-sdk-usecase-docs
copyStatus: approved
source:
  - kind: book
    ref: 01-embed-as-sdk
  - kind: readme
    ref: README.md
status: published
approvedBy: memorix-platform
approvedAt: 2026-08-12T14:18:54.076Z
---
