# Reference site → template decomposition

Source: static marketing site (xops copy). Product-specific copy is discarded. Only structure, chrome, and section patterns are kept.

## Global chrome (every page)

| Pattern | Source | Template part |
|---|---|---|
| Sticky top nav + logo + links + CTA | all `*.html` `<nav>` | `chrome/nav.html` |
| Mobile drawer + toggle script | all pages | `chrome/nav-drawer.html` + `client/nav.js` |
| Footer | all pages | `chrome/footer.html` |
| Shared tokens + base CSS | `style.css` | `theme/tokens.css`, `theme/base.css`, `theme/chrome.css` |
| Fonts (Inter + JetBrains Mono) | `<head>` links | `chrome/head.html` |

## Page kinds

| Original file | Page kind | Role (generic) |
|---|---|---|
| `index.html` | `home` | Product home: hero, story, feature strip, flow stages, CTA banner |
| `why.html` | `why` | Problem / positioning narrative |
| `operations.html` | `feature` (or custom) | Capability deep-dive |
| `tools.html` | `catalog` | Grouped inventory (tools / integrations) |
| `safety.html` | `feature` | Trust / safety deep-dive |
| `security.html` | `feature` | Security deep-dive + in-page jump nav |
| `ask.html` | `feature` | Capability + compare + command tables |
| `try.html` | `interactive` | Optional live demo shell (product-specific JS) |
| `agents.html` | `audience` | Audience contract page (agents vs humans) |
| `upstream.html` | `feature` | Workflow + command tables |
| `undo.html` | `feature` | Story cards + command tables |
| `recommendations.html` | `feature` | Recommendation cards |
| `apply.html` | `feature` | Plan / approve narrative |
| `install.html` | `install` | Install methods, flags, examples |
| `faq.html` | `faq` | Grouped Q&A |
| `guides.html` | `guides` | Guide cards → docs / PDFs |

## Section components (reusable)

Extracted from repeated class patterns across pages:

| Component id | CSS / classes | Used on | MD section type |
|---|---|---|---|
| `hero` | `.hero`, `.hero-left/right`, `.eyebrow`, `.hero-sub` | home | `hero` |
| `hero-proof-grid` | `.hero-proof-grid`, `.hero-proof`, `.hp-k`, `.hp-v` | home | `proof-grid` |
| `terminal` | `.terminal`, `.t-bar`, `.t-body`, `.ln`, `.cmd`, `.ok`… | many | `terminal` |
| `install-row` | `.install-row`, `.copy-btn` | home, install, CTA | `install-command` |
| `page-header` | `.page-header`, `.eyebrow`, `h1`, `.page-sub` | all non-home | `page-header` |
| `section-intro` | `.sec-label`, `h2`, `.lead`, `.tagline` | all | `section-intro` |
| `edge-grid` | `.edge-grid`, `.edge-item` | home, why | `edge-grid` |
| `feature-strip` | `.feature-strip`, `.feature-strip-item` | home | `feature-strip` |
| `stages` | `.stages`, `.stage`, `.s-num/name/desc` | home | `stages` |
| `arch-diagram` | `.arch-diagram`, `.arch-box`, `.arch-core` | home | `arch-diagram` |
| `free-banner` / CTA band | `.free-banner` | home | `cta-banner` |
| `two-col` | `.two-col` | many | layout wrapper |
| `check-list` | `.check-list`, `.ci`, `.ct` | safety, security, agents | `check-list` |
| `before-after` | `.problem-grid`, `.p-col.before/after` | why | `before-after` |
| `why-list` | `.why-list`, `.why-item` | why | `bullet-grid` |
| `safety-jump` | `.safety-jump` | security | `jump-nav` |
| `safety-pillars` | `.safety-pillars` | safety | `pillar-grid` |
| `tool-group` | `.tool-group`, `.tool-do does/doesnot` | tools | `ownership-groups` |
| `route-steps` | `.route-step`, `.route-arrow` | tools | `route-flow` |
| `cmd-table` | `.cmd-table`, `.cmd-row`, `.cmd-pill` | ask, upstream, undo, install | `command-table` |
| `cmd-cards` | `.cmd-card` | install | `command-cards` |
| `method-cards` | `.method-cards`, `.method-card` | install | `method-cards` |
| `faq-group` | `.faq-group`, `.faq-item` | faq | `faq-groups` |
| `guide-cards` | `.guide-card` | guides | `guide-cards` |
| `rec-card` | `.rec-card` | recommendations | `rec-cards` |
| `story-cards` | `.story-cards`, `.story-card` | undo | `story-cards` |
| `contract-grid` | `.contract-grid`, `.contract-col` | agents | `contract-split` |
| `guarantee-grid` | `.guarantee-grid` | ask | `guarantee-grid` |
| `compare-table` | `.ask-compare`, `.cmp-row` | ask | `compare-rows` |
| `area-grid` | `.area-grid`, `.area-item` | operations | `area-grid` |

## Interactive / special

| Pattern | Notes for SDK |
|---|---|
| `try.html` live resolver | Optional page kind `interactive` with product-supplied `client/<id>.js`. Not required for v1 product sites. |
| Copy-to-clipboard install | Shared client helper `client/copy.js` |
| Nav active state | Set from page `route` at render time |

## CSS organization (from `style.css`)

| Layer | Contents |
|---|---|
| `tokens.css` | colors, fonts, radii |
| `base.css` | reset, body, typography helpers (`.m`, `code`, `hr`) |
| `chrome.css` | nav, drawer, footer |
| `sections.css` | page-header, wrap, sec-label, lead, two-col |
| `components.css` | terminal, grids, cards, tables, banners, checklists |
| `responsive.css` | breakpoints ≤860px |

Inline `<style>` blocks on individual pages move into component CSS under the same selectors — no per-page CSS forks at authoring time.
