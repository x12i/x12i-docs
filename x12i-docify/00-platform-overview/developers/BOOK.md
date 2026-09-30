# x12i-docify Platform Overview — Developers

**Audience:** Engineers wiring `@x12i/docify-*` into a monorepo or publishing a product knowledge SDK.  
**Twin:** [Builders version](../builders/BOOK.md)  
**Site:** this library’s web app · platform README at `x12i-docify/README.md`

---

## Install (start here)

```bash
npm i -D @x12i/docify         # this platform’s docs knowledge SDK
npm i -D @x12i/memorix-docs   # product example (Memorix)
npm i @x12i/docify-core @x12i/docify-theme @x12i/docify-render \
      @x12i/docify-export @x12i/docify-sdk @x12i/docify-web
```

Knowledge packages (`@x12i/docify`, `@x12i/<product>-docs`) are **devDependencies** only.

---

## How to read this guide

1. Start with **install** above, then the **central idea** — one content library, two consumption surfaces.
2. Use **layers** when deciding platform vs product library responsibilities.
3. Jump to Packages, Authoring, For Humans, or For Agents for depth.

---

## The central idea

**x12i-docify** is the reusable **product site + docs + knowledge packs** platform for x12i monorepos.

> One content library (`BOOK.md` + use cases). Two consumption surfaces. Same design system everywhere — products change naming and content only.

| Audience | Best form | What we ship |
|---|---|---|
| **Humans** | Web app | Product home, docs hub, roles, use cases, catalog, book landings, chapter reader, MD/PDF downloads — `@x12i/docify-web` |
| **AI agents** | Markdown + packages | Per-book MD, use-case packs, chapter indexes, `agent-manifest.json`, `@x12i/docify-sdk` / product `@…-docs` |

Knowledge SDKs are **devDependencies** — documentation for tools and agents, not a production runtime.

---

## 1. What x12i-docify is

### The problem it solves

Every product monorepo needs:

- a branded docs **site** humans can browse,
- **ebooks** with stable chapter structure,
- **task-first use cases** that deep-link into chapters,
- **agent-friendly** Markdown packs and a discoverable manifest,
- one **visual system** so products do not invent competing UIs.

Docify answers that with shared packages. Product folders supply content and brand strings only.

### Who uses what

| You are… | Primary surface | Install |
|---|---|---|
| Reader (human) | Product `dist/web` | Nothing — open the site |
| Content author | `BOOK.md` + `site-pages` + `data/*.json` | Platform packages in the monorepo |
| Integrator / platform engineer | `@x12i/docify-*` | Platform packages; optional product `@…-docs` as `devDependency` |
| AI agent / tooling | MD downloads + knowledge SDK | `npm i -D @your-scope/<product>-docs` |

---

## 2. Layers

```mermaid
flowchart TB
  Platform[x12i-docify platform packages]
  Product["&lt;product&gt;-docs content library"]
  Web[dist/web for humans]
  SDK["@…-docs knowledge package"]
  Product --> Platform
  Product --> Web
  Product --> SDK
```

| Layer | What it is |
|---|---|
| `x12i-docify` | Shared platform (theme, render, web, export, SDK, screenshots) |
| `<product>-docs/` | Product content: books, site-pages, catalog, use cases |
| `@x12i/<product>-docs` | Knowledge SDK + MD packs for agents (`npm i -D`) |

Memorix is the large reference implementation: `memorix-docs/` → `@x12i/memorix-docs`.  
**This library** is the platform documenting itself (dogfood).

---

## 3. Hard rules

1. **Do not fork** `@x12i/docify-theme` or `@x12i/docify-web` per product.
2. Knowledge packages are **devDependencies**, never production UI runtime.
3. Markdown (`BOOK.md`) is the **source of truth**; HTML/PDF are derived.
4. Use-case paths must reference **real chapter slugs** (H2 headings).
5. Site pages use **YAML front-matter**; the platform renders HTML.

---

## 4. Where to go next

| Goal | Book |
|---|---|
| Package map | [Packages](../../01-packages/developers/BOOK.md) |
| Wire a new library | [Authoring a Library](../../02-authoring/developers/BOOK.md) |
| Human site behavior | [For Humans](../../03-for-humans/developers/BOOK.md) |
| Agent / SDK path | [For Agents](../../04-for-agents/developers/BOOK.md) |
| Theme contract | [Design System](../../05-design/developers/BOOK.md) |
