# Orient on x12i-docify

> **Use case id:** `orient-docify`
> **Goal:** Understand the dual-audience platform and where product libraries fit.
> **Audiences:** developers, builders
> **Tags:** platform, start-here

## Reading path

1. **Platform Overview** (developers) → chapters: `the-central-idea`, `1-what-x12i-docify-is`, `2-layers`, `4-where-to-go-next`

## From: Platform Overview — The central idea

**x12i-docify** is the reusable **product site + docs + knowledge packs** platform for x12i monorepos.

> One content library (`BOOK.md` + use cases). Two consumption surfaces. Same design system everywhere — products change naming and content only.

| Audience | Best form | What we ship |
|---|---|---|
| **Humans** | Web app | Product home, docs hub, roles, use cases, catalog, book landings, chapter reader, MD/PDF downloads — `@x12i/docify-web` |
| **AI agents** | Markdown + packages | Per-book MD, use-case packs, chapter indexes, `agent-manifest.json`, `@x12i/docify-sdk` / product `@…-docs` |

Knowledge SDKs are **devDependencies** — documentation for tools and agents, not a production runtime.

---

## From: Platform Overview — 1. What x12i-docify is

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

## From: Platform Overview — 2. Layers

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

## From: Platform Overview — 4. Where to go next

| Goal | Book |
|---|---|
| Package map | [Packages](../../01-packages/developers/BOOK.md) |
| Wire a new library | [Authoring a Library](../../02-authoring/developers/BOOK.md) |
| Human site behavior | [For Humans](../../03-for-humans/developers/BOOK.md) |
| Agent / SDK path | [For Agents](../../04-for-agents/developers/BOOK.md) |
| Theme contract | [Design System](../../05-design/developers/BOOK.md) |

## Also see

- **Platform Overview** (`00-platform-overview`) — What x12i-docify is, who it serves, and how product libraries plug in without forking UI.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
