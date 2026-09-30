# Design System — Developers

**Audience:** Engineers integrating theme assets into a product build.  
**Twin:** [Builders version](../builders/BOOK.md)

---

## 1. Principle

**One design system.** Product libraries change **naming and content only** — not layout, palette, or component chrome.

Wire CSS from `@x12i/docify-theme` (or the monorepo `packages/docify-theme` path) into the content bundle. Do not copy-fork stylesheets into the product folder.

---

## 2. Identity

- IBM Plex Sans / Mono
- Neutral near-white surface, single blue accent + warm builders accent (`--accent`, `--accent-alt`)
- Site chrome for product home, docs hub, catalog, use cases
- Book bodies for chapter reading (screen-tuned; print stays PDF-safe)

Product `data/site.json` may set `accent` / `accentAlt` CSS colors within the shared system — not a second brand language.

---

## 3. Surfaces

| Surface | Stylesheet | Notes |
|---|---|---|
| Web app shell | `site.css`, `extras.css` | Product/docs chrome |
| Chapter reader | `book.css` | Screen column + print rules |
| Tokens | `tokens.css` | Shared variables |

---

## 4. Do not

- Fork a second theme per product
- Invent a new brand palette that fights the shared system
- Treat the knowledge SDK as a production UI dependency
- Hand-author HTML for marketing routes — use site-page Markdown + front-matter
