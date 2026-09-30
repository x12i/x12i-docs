# Product site content model

All product-site truth is authored as **Markdown files with YAML front matter** (plus one JSON site config). Nothing is hard-coded in templates except layout structure and chrome.

## Directory layout (inside a product library)

```
product-site/                      # or content root configured in docify.config
  data/
    product-site.json              # brand, nav, publish, CTAs
  content/
    pages/                         # route-level pages (home, why, install, …)
      home.md
      why.md
      install.md
      faq.md
      guides.md
      {feature-slug}.md            # optional dedicated feature pages
    features/                      # first-class feature records
      {id}.md
    stories/                       # narrative / business-value stories
      {id}.md
    values/                        # positioning values / pillars
      {id}.md
    faq/
      {group-id}.md                # one file per FAQ group, or items as ---
    guides/
      {id}.md
    commands/                      # optional command catalog snippets
      {id}.md
```

Open-Markdown emission (for agents) mirrors the same tree under `dist/product-site/agent/`.

---

## `data/product-site.json`

```jsonc
{
  "version": 1,
  "product": "memorix",
  "productName": "Memorix",
  "tagline": "Short product tagline",
  "description": "One-line SEO / social description",
  "logoText": "memorix",                 // nav logo text
  "knowledgePackage": "@x12i/memorix-docs",
  "docsUrl": "https://docs.memorix.x12i.com",   // optional link out to docs surface
  "primaryCta": {
    "label": "Get Memorix",
    "href": "/install"
  },
  "secondaryCta": {
    "label": "Read the docs",
    "href": "https://docs.memorix.x12i.com"
  },
  "nav": [
    { "label": "Why", "href": "/why" },
    { "label": "Features", "href": "/features" },
    { "label": "Install", "href": "/install" },
    { "label": "FAQ", "href": "/faq" },
    { "label": "Guides", "href": "/guides" }
  ],
  "footerLinks": [
    { "label": "Docs", "href": "https://docs.memorix.x12i.com" },
    { "label": "GitHub", "href": "https://github.com/…" }
  ],
  "brand": {
    "accent": "#00D4AA",
    "accentDim": "#004D3D",
    "bg": "#0A0B0E",
    "surface": "#111318",
    "surface2": "#1A1F2A",
    "border": "#232830",
    "text": "#E8EAED",
    "muted": "#6B7280",
    "danger": "#FF6B6B",
    "warning": "#F59E0B",
    "fontSans": "Inter, system-ui, sans-serif",
    "fontMono": "'JetBrains Mono', ui-monospace, monospace"
  },
  "publish": {
    "enabled": true,
    "provider": "cloudflare-pages",
    "projectName": "memorix-site",          // CF Pages project
    "hostname": "memorix.x12i.com",         // NO docs. prefix
    "baseDomain": "x12i.com",
    "subdomain": "memorix"                  // {subdomain}.{baseDomain}
  },
  "seo": {
    "titleTemplate": "{page} — {productName}",
    "defaultTitle": "{productName} — {tagline}",
    "ogImage": "/assets/og.png"
  }
}
```

**Hostname rule:** product site uses `{subdomain}.{baseDomain}`. Docs site (existing) may use `docs.{subdomain}.{baseDomain}`. Never put `docs.` on the product-site hostname.

---

## Shared front-matter fields

Every content file:

```yaml
---
id: unique-kebab-id          # required, unique within kind
title: Human title           # required
summary: One-line summary    # required for indexes / cards
order: 10                    # optional sort weight (asc)
status: published            # draft | published (draft excluded from build unless --drafts)
tags: [agents, safety]       # optional
updated: 2026-07-30          # optional ISO date
---
```

Body is Markdown (GFM). Inline code and fenced blocks are first-class (terminal sections prefer structured data — see below).

---

## Features — `content/features/{id}.md`

Business capability units. Drive home feature-strip, `/features` index, and optional dedicated pages.

```yaml
---
id: safe-publish
title: Ship fast. Nothing leaks.
summary: Pack checks and sensitive-file blocks before anything reaches the registry.
eyebrow: Safety                         # small mono label on cards
href: /safety                           # optional deep link (page or anchor)
icon: shield                            # optional token, not raw SVG
audience: [humans, agents]              # optional
valueProps:                             # short bullets for cards
  - No silent publish
  - Deterministic gates
proof:                                  # optional proof chips
  - label: Default
    text: Safety is on unless explicitly bypassed
page: safety                            # optional: bind to a page id for full narrative
---

Long-form Markdown body used on the feature detail section/page.
Explain **business value**, not only mechanics.
```

---

## Stories — `content/stories/{id}.md`

Narrative arcs: problem → contract → outcome. Used on home story band, why page, story-card grids.

```yaml
---
id: missing-contract
title: The repository became the operating surface
summary: Tools own domains. Nobody owned the contract between them.
kind: positioning                       # positioning | journey | customer | agent
eyebrow: The positioning
highlights:                             # edge-grid items
  - title: Why it exists
    body: Repo work crosses tool boundaries…
  - title: What is different
    body: Not another package manager…
  - title: What you get
    body: Fewer missed steps…
cta:
  label: Read why
  href: /why
---

Full narrative body (optional if highlights carry the story).
```

---

## Values — `content/values/{id}.md`

Pillars / guarantees / non-claims. Drive pillar grids, check-lists, contract splits, guarantee grids.

```yaml
---
id: deterministic-plans
title: Deterministic plans before danger
summary: Humans and agents see the plan before anything mutates.
kind: pillar                            # pillar | guarantee | non-claim | principle
polarity: positive                      # positive | negative (for before/after, does/does-not)
group: agent-contract                   # optional grouping key
---

Optional longer explanation.
```

---

## Pages — `content/pages/{id}.md`

Route-level composition. A page declares **which sections to render** and in what order. Section bodies can be inline or references to features/stories/values.

```yaml
---
id: home
kind: home                              # home | why | feature | install | faq | guides | audience | catalog | custom
route: /                                # URL path
title: Home
navLabel: Home                          # omit to hide from auto-nav
seoTitle: "{productName} — {tagline}"
sections:
  - type: hero
    eyebrow: The operating layer for …
    headline: One safe surface for the work around your tools.
    sub: |
      Longer hero subcopy with **markdown**.
    installCommand: npm install -g @acme/product
    installAlt: "Or run: npx @acme/product@latest"
    tagline: Native tools keep authority. We own the operating contract.
    primaryCta: { label: "Try it", href: "/try" }
    proofRefs: [edge, value, why-now]   # value ids OR inline proof below
    proof:
      - label: Edge
        text: One deterministic command surface.
      - label: Value
        text: Less archaeology, safer releases.
      - label: Why now
        text: Agents need contracts.
    terminal:                           # optional structured terminal demo
      title: terminal
      lines:
        - { text: "~ projects/my-app", style: dim }
        - { text: "$ product ops status", style: cmd }
        - { text: "✓  workspaces detected", style: ok }

  - type: section-intro
    id: the-story
    label: The positioning
    title: The repository became the operating surface.
    lead: |
      Multi-paragraph lead…

  - type: arch-diagram
    caption: One operating surface, top to bottom
    top: [Human developer, Code agent]
    core:
      title: product
      subtitle: detect · route · plan · execute · report
    bottom: [npm, git, CI, tests, scanners]

  - type: edge-grid
    storyRef: missing-contract          # pulls highlights from a story
    # OR items: [{ title, body }]

  - type: feature-strip
    featureRefs: [safe-publish, ask-intent, agent-contract]
    # fills from features/*.md; order preserved

  - type: stages
    command: "$ product full-flow"
    items:
      - { num: "01", name: Detect, desc: "…" }
      - { num: "02", name: Plan, desc: "…" }

  - type: cta-banner
    title: 100% free. That's it.
    body: MIT licensed. No tiers.
    badges: [Open source, MIT]
    installCommand: npm install -g @acme/product
---
```

### Other page kinds (section recipes)

**why** — `page-header` + `bullet-grid` + `before-after` + story refs + value refs  

**feature** — `page-header` + any mix of `terminal`, `two-col`, `check-list`, `command-table`, `contract-split`, `rec-cards`, `story-cards`, `jump-nav`  

**install** — `page-header` + `install-command` + `method-cards` + `command-cards` + `command-table`  

**faq** — `page-header` + `faq-groups` (from `content/faq/`)  

**guides** — `page-header` + `guide-cards` (from `content/guides/`)  

**audience** — `page-header` + `contract-split` + terminals (agents vs humans)  

**catalog** — `page-header` + `ownership-groups` + `route-flow`  

---

## FAQ — `content/faq/{group}.md`

```yaml
---
id: getting-started
title: Getting started
order: 10
items:
  - q: Do I need an account?
    a: |
      No. Install and run locally.
  - q: Does it replace my package manager?
    a: |
      No. Native tools keep authority.
---
```

Alternatively, one file per item with `group: getting-started` — both shapes are accepted; group files are preferred for editorial control.

---

## Guides — `content/guides/{id}.md`

```yaml
---
id: operators-handbook
title: Operator handbook
summary: Day-2 runbooks for production.
number: "01"
chapters:
  - Install and first run
  - Safety defaults
  - Agent approval line
actions:
  - { label: Read online, href: "https://docs…/…", style: primary }
  - { label: PDF, href: "/downloads/operators.pdf", style: secondary }
meta: "42 pages · PDF"
---
```

---

## Commands — `content/commands/{id}.md` (optional)

Structured command catalog for `command-table` / `command-cards` sections without embedding tables in page YAML.

```yaml
---
id: ops-status
title: ops status
summary: Read-only repository detection.
group: operations
command: product ops status
flags:
  - { flag: "--json", desc: "Machine-readable plan" }
example: |
  $ product ops status --json
---
```

---

## Section type registry (v1)

| `type` | Purpose | Primary fields |
|---|---|---|
| `hero` | Home hero | eyebrow, headline, sub, install*, proof, terminal, cta |
| `page-header` | Inner page header | eyebrow, title, sub, jumpNav |
| `section-intro` | Label + H2 + lead | label, title, lead, tagline |
| `proof-grid` | 3-up proof chips | items[] / valueRefs |
| `terminal` | Fake terminal | title, lines[] |
| `install-command` | Copyable install | command, alt |
| `edge-grid` | 3-up edge cards | items[] / storyRef |
| `feature-strip` | Linked feature cards | featureRefs[] |
| `stages` | Numbered flow | command, items[] |
| `arch-diagram` | Layer diagram | top, core, bottom |
| `cta-banner` | Closing CTA | title, body, badges, install |
| `bullet-grid` | Why-list style | items[] / valueRefs |
| `before-after` | Pain vs after | before{}, after{} |
| `check-list` | Check rows | items[] / valueRefs |
| `jump-nav` | In-page anchors | links[] |
| `pillar-grid` | Safety pillars | valueRefs[] |
| `two-col` | Layout; nests blocks | left[], right[] |
| `command-table` | Cmd + description | title, rows[] / commandRefs |
| `command-cards` | Labeled cmd cards | cards[] / commandRefs |
| `method-cards` | Install methods | methods[] |
| `faq-groups` | FAQ | groupRefs[] or all |
| `guide-cards` | Guides | guideRefs[] |
| `rec-cards` | Recommendation cards | items[] |
| `story-cards` | Story card grid | storyRefs[] |
| `contract-split` | Safe vs approval | left{}, right{} |
| `guarantee-grid` | Guarantee tiles | valueRefs[] |
| `compare-rows` | A vs B rows | rows[] |
| `area-grid` | Capability areas | items[] |
| `ownership-groups` | Does / does-not | groups[] |
| `route-flow` | Step arrows | steps[] |
| `markdown` | Free MD body | body |
| `feature-body` | Pull feature MD | featureRef |
| `story-body` | Pull story MD | storyRef |
| `plantuml` | Build-time PlantUML → local SVG + Visual/Table/Code toggle | id, code or codeRef, textAlternative, howToRead, title? |

---

## Validation rules (content)

1. Every `id` unique within its kind; routes unique across pages.
2. All `*Refs` resolve to published records (or build fails).
3. `kind` ∈ allowed page kinds; `type` ∈ section registry.
4. `publish.hostname` must equal `{subdomain}.{baseDomain}` and must **not** start with `docs.`.
5. Brand colors must be valid CSS colors.
6. Draft content excluded unless `DOCIFY_PRODUCT_SITE_DRAFTS=1`.
7. Nav `href`s must resolve to a page route or absolute URL.
8. Terminal `lines[].style` ∈ `dim|cmd|ok|err|warn|plain`.
9. Feature/story/value `summary` max 200 chars (card layouts).
10. At least one page with `route: /` and `kind: home`.
11. `copyStatus` ∈ `placeholder | derived | gap | approved` (absent ⇒ treat as `derived`; never imply `approved`).
12. `derived` / `approved` records require non-empty `source`.
13. `gaps` MUST be empty for `approved`.
14. Copy lint (FR-23) MUST pass with zero errors for validate/build; zero warnings under `--strict`. Publish requires all records `approved`.

### Shared copy front matter

| Field | Purpose |
|---|---|
| `copyStatus` | Lifecycle: placeholder → derived → approved (or gap) |
| `source` | Provenance list (`kind` + optional `ref` / `lines`) |
| `sourceHash` | `sha256:…` of concatenated source excerpts |
| `derivedAt` / `derivedBy` | Derivation stamp |
| `approvedBy` / `approvedAt` | Approval stamp |
| `gaps` | Typed missing-field markers |

Version backups live under `content/<kind>/.versions/` (not loaded as content).

---

## Agent / dual-audience emission

On build, each record emits:

| Artifact | Path |
|---|---|
| Open MD mirror | `agent/product-site/features/{id}.md` (etc.) |
| Search records | entries in root `SEARCH.json` with `type: product-feature\|product-story\|…` and `webPath` |
| Manifest slice | `agent-manifest.json` → `productSite: { pages, features, … }` |
| SDK accessors | `sdk.productSite.features()`, `.stories()`, `.values()`, `.page(id)` |

Knowledge packages remain **devDependencies** — product-site open MD is for agents evaluating the product, not a production UI runtime.
