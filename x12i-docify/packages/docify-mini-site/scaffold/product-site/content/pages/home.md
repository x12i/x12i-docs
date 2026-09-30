---
id: home
kind: home
route: /
title: Home
seoTitle: "{productName} — {tagline}"
status: published
copyStatus: placeholder
sections:
  - type: hero
    eyebrow: The operating layer for your product story
    headline: One clear surface for {{accent}}business value.{{/accent}}
    sub: |
      Replace this copy. Lead with the outcome buyers care about — not the internal architecture dump.
      **Humans** and **agents** should both understand the contract in under a minute.
    installCommand: npm install -g @acme/acme
    installAlt: "Or run without installing: `npx @acme/acme@latest`"
    tagline: Native tools keep authority. Acme owns the operating contract.
    primaryCta:
      label: See features
      href: /features
    proof:
      - label: Edge
        text: One deterministic surface across the work that matters.
      - label: Value
        text: Less archaeology, safer changes, clearer next steps.
      - label: Why now
        text: Agents need contracts, not another shell prompt.
    terminal:
      title: terminal
      lines:
        - { text: "~ projects/app", style: dim }
        - { text: "$ acme status", style: cmd }
        - { text: "✓  environment detected", style: ok }
        - { text: "✓  policy loaded", style: ok }
        - { text: "→ acme plan", style: dim }

  - type: section-intro
    id: the-story
    label: The positioning
    title: Tell the story {{accent}}before the feature list.{{/accent}}
    lead: |
      Use a story record for the edge grid. Keep this lead about the market problem and the contract you sell.

  - type: edge-grid
    storyRef: missing-contract

  - type: feature-strip
    featureRefs: [safe-defaults, clear-contract, agent-ready]

  - type: stages
    command: "$ acme full-flow"
    items:
      - { num: "01", name: Detect, desc: "Read current state without mutation." }
      - { num: "02", name: Plan, desc: "Emit a deterministic plan humans and agents share." }
      - { num: "03", name: Approve, desc: "Draw the approval line for dangerous steps." }
      - { num: "04", name: Execute, desc: "Run with native owners still in charge." }

  - type: cta-banner
    title: Start with the contract.
    body: Install locally. Point docs at the docs hostname. Publish this site optionally to `{product}.{domain}`.
    badges: [Markdown-authored, Cloudflare-optional]
    installCommand: npm install -g @acme/acme
---
