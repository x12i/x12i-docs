# x12i-docify Platform Overview — Builders

**Audience:** Content authors writing books and site pages for a product docs library.  
**Twin:** [Developers version](../developers/BOOK.md)

---

## How to read this guide

Focus on **what you author** and **what readers see**. Leave package wiring details to the developers twin unless you also own the build scripts.

---

## The central idea

You write **one library of Markdown**. Docify turns it into:

- a **website** people browse (roles → use cases → chapters),
- **downloadable books** (MD, and PDF when built),
- **use-case packs** agents can load without scraping HTML.

You do **not** design a new theme or web app. You fill content contracts.

---

## 1. What you own

| Artifact | Your job |
|---|---|
| `NN-slug/{audience}/BOOK.md` | Chapter bodies (H2 = chapter) |
| `NN-slug/site-pages/landing.md` | Book landing copy |
| `site-pages/*.md` | Product home, docs hub, getting started, … |
| `data/catalog.json` | Roles, families, book metadata |
| `data/use-cases.json` | Task → book + chapter slugs |
| `data/site.json` | Brand strings, nav, knowledge package name |

---

## 2. Layers

Product content lives in a **docs library** folder (for Memorix: `memorix-docs/`; for this platform: this tree under `x12i-docify/`). The platform packages under `packages/docify-*` stay shared.

---

## 3. Hard rules (author edition)

1. Prefer **task-first use cases** over dumping entire books into one path.
2. Chapter slugs come from **H2 titles** — rename headings carefully; update use cases.
3. Keep **developers** and **builders** twins in sync on shared facts; diverge only on depth and tone.
4. Never invent a second visual brand that fights the shared design system.

---

## 4. Where to go next

| Goal | Book |
|---|---|
| Authoring recipe | [Authoring a Library](../../02-authoring/builders/BOOK.md) |
| Human navigation | [For Humans](../../03-for-humans/builders/BOOK.md) |
| Design do / don’t | [Design System](../../05-design/builders/BOOK.md) |
