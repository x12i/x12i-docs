# Docify Today — Expert Briefing

**Audience:** engineers extending Docify (especially the human web surface).  
**Scope:** how the platform works **as shipped in this monorepo**, with deepest detail on web.  
**Companion:** short operational overview in [`README.md`](./README.md); authored narrative books under `00-platform-overview/` … `06-getting-started-and-tutorials/`.

This document is the **system map**, not a product marketing page. Prefer citing paths and APIs below when proposing changes.

---

## 0. One-sentence model

Authors declare documentation truth (`BOOK.md`, `site-pages/`, `data/*.json`, knowledge Markdown). Docify **validates → indexes → renders a static human site → packs open Markdown + an SDK for agents**. It does **not** discover product truth by scanning application source repositories.

A second human surface — the **product mini-site** (`@x12i/docify-product-site`) — publishes business-value pages (features, stories, values) to `{product}.{domain}` separately from `docs.{product}.{domain}`. Specs live under `packages/docify-mini-site/docs/`.

**PlantUML:** authors write `diagrams/*.plantuml.md` (docs) or `plantuml` sections (product-site). Build renders **local SVG** via the PlantUML CLI (or `DOCIFY_PLANTUML_STUB=1`); the web hydrates Visual | Table | Code using existing diagram CSS. Agents receive fenced PlantUML source under `agent/diagrams/`.

```
Author content
      │
      ▼
buildContentBundle  →  dist/bundle   (HTML + MD + JSON + agent tree + assets)
      │
      ▼
assembleWebTree + injectServeGuard + verifyWebAssets  →  dist/web
      │
      ├── Humans:  docify-web serve / Cloudflare Pages
      └── Agents:  npm i -D @x12i/<product>-docs + INDEX.md / SEARCH.json / packs

buildProductSite → dist/product-site  (optional second surface)
```

---

## 1. Dual audience (unchanged contract)

| Audience | Best form | What ships |
|---|---|---|
| **Humans** | Static web app | Product/docs chrome, journeys, catalog, use cases, non-iframe chapter reader, knowledge HTML, local search, diagrams — shell from `@x12i/docify-web`, styles from `@x12i/docify-theme`, pages from `@x12i/docify-render` + export |
| **AI agents** | Open Markdown + npm packages | `INDEX.md`, `SEARCH.json`, packs, `agent-manifest.json` (with `packageVersion` / `generatedAt`), SDK `meta()`, `@x12i/docify` / `@x12i/<product>-docs` |

Central design rule (see `00-platform-overview/developers/BOOK.md`):

> **One content library → two consumption surfaces → one design system.** Products change naming and content only; they must not fork theme or web shells.

Knowledge SDKs are **devDependencies only** — tooling for agents, never a production UI runtime.

---

## 2. Package graph

| Directory | npm name | Role |
|---|---|---|
| `packages/docify-core` | `@x12i/docify-core` | Zod schemas, `define*`, loaders, validate, README templates, `docify.config` types |
| `packages/docify-theme` | `@x12i/docify-theme` | Shared CSS: `tokens.css`, `site.css`, `book.css`, `extras.css` |
| `packages/docify-render` | `@x12i/docify-render` | Markdown → HTML (site pages, book landings, case-file books, knowledge pages, serve-guard script) |
| `packages/docify-screenshots` | `@x12i/docify-screenshots` | Optional shot capture; copied into bundle if present |
| `packages/docify-export` | `@x12i/docify-export` | Bundle build, open knowledge emit, assemble/harden/serve web, Cloudflare publish, npm release order |
| `packages/docify-sdk` | `@x12i/docify-sdk` | `createDocifySdk` / `createEbooksSdk` over an embedded bundle |
| `packages/docify-web` | `@x12i/docify-web` | Static shells (`public/*`) + `docify-web serve` |
| `packages/docify` | `@x12i/docify` | Framework CLI + dogfood knowledge SDK |
| `packages/docify-docs` | `@x12i/docify-docs` | Dogfood open-Markdown mirror (`files/`) |

Dependency direction (simplified):

```
docify-core
    ↑
docify-render
    ↑
docify-export  ←── docify-screenshots (optional peer)
    ↑
docify (CLI + SDK dogfood) ←── docify-sdk
    └── mirrors → docify-docs

docify-theme ──copied into──→ bundle assets/
docify-web   ──overlayed into──→ dist/web (selected shells)
```

**Platform vs product libraries**

| Layer | Examples | Responsibility |
|---|---|---|
| Platform | `x12i-docify/` | Shared packages + dogfood docs *of Docify itself* |
| Product content library | `memorix-docs/`, `knowx-docs/` | Books, `site-pages/`, `data/*`, knowledge MD; brand via `site.json` |
| Product knowledge package | `@x12i/memorix-docs`, `@x12i/knowx-docs` | Embedded bundle via `createDocifySdk` |

Product library root READMEs must stay the **two-line Docify pointer templates** (`libraryRootReadme` / `knowledgePackageReadme` in core). This platform tree is the documentation exception.

Root scripts (`package.json`):

- `build` — core → render → screenshots → export → sdk  
- `build:docs` — `scripts/build-bundle.mjs` + `build-knowledge.mjs`  
- `docs` / `docs:serve` — `scripts/docs.mjs`  
- `docs:check` — package completeness + `verify assets dist/web`

---

## 3. Web stack — “Docify today” for humans

This is the primary extension surface for UI/features.

### 3.1 Mental model

The human site is a **static file tree**, not a React/SPA framework:

1. **Generated HTML** from authored `site-pages/` and knowledge (majority of routes).
2. **Kept shells** from `docify-web/public/` that must win over generation: **`read.html`**, **`agents.html`**.
3. **Shared client helpers** in one unbundled `app.js` (globals; hydrates sections after load).
4. **Shared CSS** copied from theme into `/assets/*.css`.
5. **JSON at site root** (`site.json`, `catalog.json`, `use-cases.json`, `sequences.json`, `knowledge.json`, `SEARCH.json`, `pages.json`, …) fetched by the client.

Absolute paths (`/assets/site.css`, `/app.js`) are intentional so Cloudflare Pages and local serve share URLs. Opening `file://` is unsupported; a serve-guard replaces the body with “Serve this site…”.

### 3.2 `packages/docify-web` layout

```
packages/docify-web/
  package.json          # bin: docify-web; exports ./public/*
  README.md
  bin/
    docify-web.js       # HTTP serve + route resolution
    docify-web.mjs
  public/
    app.js              # shared client helpers + hydrators
    index.html          # fallback role chooser (usually overridden)
    catalog.html        # fallback catalog UI
    use-cases.html      # fallback use-case grid
    getting-started.html
    read.html           # KEEP — non-iframe chapter reader
    agents.html         # KEEP — agents / SDK install page
```

### 3.3 Assemble rule (`assembleWebTree`)

Source: `packages/docify-export/src/assemble-web.ts`.

```
bundleDir  ──cp──►  webOut
publicDir  overlay: copy non-HTML always;
           HTML only if basename ∈ keepPublicHtml
           (default: read.html, agents.html)
```

Implication: generated `site-pages` win for `/`, `/docs`, `/catalog`, `/use-cases`, etc. Public fallbacks exist for local/dev when a page was not generated. **Never put a new “must win” shell in `public/` without adding it to `keepPublicHtml`.**

### 3.4 Routing

**Local serve** (`packages/docify-web/bin/docify-web.js` → `resolvePath`):

1. Require `catalog.json` in the served tree.
2. Consult `pages.json` (`{ version, pages: [{ page, route, file, title, bookId? }] }`).
3. Extensionless resolution matching static hosts: `/search` → `search.html`, `/concepts/x` → `concepts/x.html`.
4. Fallback: look in `bundleDir`, then package `public/`.

**Production (Cloudflare Pages):** same filenames on disk; no Node router required.

### 3.5 Page inventory (routes humans actually hit)

| Route / file | Typical source | Behavior |
|---|---|---|
| `/` → `index.html` | Generated `site-pages/product-home.md` (`page: product-home`) | Product marketing home |
| `/docs` → `docs.html` | `site-pages/home.md` (`docs-home`) | Docs hub |
| `/audience` | `audience-chooser.md` | Role / path chooser |
| `/getting-started` | `getting-started.md` | Start paths |
| `/journey` | `journey.md` + `#journey-root` + `hydrateJourney` | Ordered required/optional steps → `/read?...` |
| `/use-cases` | Generated or public fallback | Task cards → reader + MD packs |
| `/catalog` | Generated or public | Book table by audience |
| `/books/<id>` | Always generated (`renderBookLandingHtml`) | Book landing + Read CTAs |
| `/read?book=&role=#slug` | **`public/read.html`** | Non-iframe chapter reader |
| `/agents` | **`public/agents.html`** | Knowledge package install + manifest links |
| `/search` | `writeKnowledgeSitePages` | Local search over `SEARCH.json` |
| `/explore` | knowledge emitter | Authored relationships explorer |
| `/concepts`, `/guides`, `/scenarios`, `/diagrams` (+ `/:id`) | knowledge emitters | Indexes + detail |
| `/tutorials/:id` | knowledge | Tutorial pages |

**`PageKind` enum** (`docify-core` `PageKindSchema`):  
`product-home | docs-home | audience-chooser | catalog | use-cases | getting-started | journey | agents | book-landing`.

Note: prose under `site/` (e.g. `site/for-humans.md`) is legacy narrative; **live chrome is `site-pages/` + YAML front matter**.

### 3.6 Client runtime (`public/app.js`)

No bundler. Key globals:

| Function | Role |
|---|---|
| `loadCatalog` / `loadSite` / `loadUseCases` / `loadSequences` / `loadJson` | Fetch site-root JSON |
| `renderTopbar` / `renderSiteFooter` / `formatFooterMeta` | Chrome; footer shows `v{packageVersion} · Updated {YYYY-MM-DD}` |
| `bindNavToggle` | Mobile nav |
| `hydratePage(kind)` | Dispatches catalog / use-cases / journey / tutorials / diagrams / search |
| `hydrateCatalog` | Book rows → `/books/<id>` |
| `hydrateUseCases` | Grouped cards; `useCaseOpenHref` → `/read?book=&role=#chapter` |
| `hydrateJourney` | Accordion from `sequences.json`; audience filter |
| `hydrateTutorials` | Chapter list from `*.chapters.json` |
| `hydrateSearch` | Client substring filter over `SEARCH.json` (fallback `/agent/SEARCH.json`); type chips; max 40 hits |
| `hydrateDiagram` | Accessible views: diagram / list / table / steps; SVG; Mermaid in `<details>` |
| `hydrateRelationshipExplorer` | `/explore` over `knowledge.json` relationships |

Generated pages call `hydratePage("<kind>")` (or embed `data-hydrate` / `data-diagram-id`) from inline scripts.

### 3.7 Non-iframe reader (`read.html`) — design of record

Explicitly **not** an iframe wrapping case-file HTML:

- Query: `book`, `role` (audience, default `developers`); hash = chapter slug.
- Loads Markdown from the agent/download path (`downloads/books/<id>/<role>.md` via manifest).
- Splits on `## ` client-side; renders with **`markdownLite`** (escape + small MD subset).
- Sidebar chapter nav, prev/next, mobile sidebar toggle, skip link.
- Styles: `/assets/site.css`, `extras.css`, **`book.css`**.

Separately, build emits full **case-file HTML** (`books/<id>/<audience>.html` via `renderBookHtml` / `marked` + callout enhancement) for PDF/`wkhtmltopdf` and offline viewing. That HTML is **not** embedded in the SPA reader.

**Implication for extenders:** richer chapter rendering in the *browser reader* means changing `read.html`’s `markdownLite` (or replacing it). Richer *download/PDF* HTML means `md-to-casefile.ts`.

### 3.8 Theme (`@x12i/docify-theme`)

| File | Use |
|---|---|
| `tokens.css` | Design tokens (`--ink`, `--accent`, fonts — IBM Plex Sans, etc.) |
| `site.css` | Product/docs chrome |
| `book.css` | Case-file / reader article |
| `extras.css` | Journey, search, install callout, diagrams, etc. |

`buildContentBundle` copies theme CSS into `dist/bundle/assets/{site,extras,book}.css`. Products brand via `data/site.json` (`accent`, `accentAlt`, `brand`, …) stamped onto `site.json` and often applied as CSS variables on `<body>`.

**Hard rule:** do not fork theme per product.

### 3.9 Markdown → HTML (`@x12i/docify-render`)

| API | Input | Output |
|---|---|---|
| `renderSitePageHtml` | YAML site page + MD body | Full chrome page; sections; optional install callout; hydrate hooks |
| `renderBookLandingHtml` | Catalog book ± landing MD | `/books/<id>` |
| `renderBookHtml` | `BOOK.md` | Case-file HTML for downloads/PDF |
| `writeKnowledgeSitePages` | `KnowledgeLibrary` | `search.html`, `explore.html`, per-type indexes + detail pages |
| `chapterIndex` / `extractChapters` / `spliceChapters` | MD | Reader indexes + use-case packs |
| `fileProtocolGuardScript` | options | Inline serve notice (`SERVE_GUARD_MARKER`) |

**Site section types** (`SectionSchema`):  
`capabilities | trust | featured | tracks | audience-cards | note | install | catalog-table | use-case-lists | tutorials`.

Journey is special-cased when `page === "journey"` (injects `#journey-root`), not a section type. Install callouts auto-inject on configured entry page kinds.

### 3.10 Content kinds that feed the web

| Kind | Authoring | Web surface |
|---|---|---|
| **Site pages** | `site-pages/*.md` + YAML | Marketing/docs chrome routes |
| **Books** | `<bookDir>/<audience>/BOOK.md` (H2 chapters) | Landings + `/read` + downloads + case-file HTML |
| **Knowledge** | `data/*.json` and/or MD dirs (concepts, guides, scenarios, diagrams, tutorials) | `/concepts/…`, search records, `knowledge.json`, agent packs |
| **Journeys** | `data/sequences.json` | `/journey` hydration |
| **Use cases** | `data/use-cases.json` | `/use-cases` + packs under `downloads/use-cases/` |
| **Catalog / site brand** | `data/catalog.json`, `data/site.json` | Nav, roles, book list, accents |

Dogfood example brand: `data/site.json` (`product: docify`, `knowledgePackage: @x12i/docify`, nav including Journey / Search / Explore).

### 3.11 Search (today)

- **Build:** `emitOpenKnowledge` produces `SearchIndex` records: `type`, `id`, `title`, `summary`, `aliases`, `tags`, `path`, **`webPath`**.
- **Files:** root `SEARCH.json` + `agent/SEARCH.json`.
- **UI:** `/search` → `hydrateSearch` — **local** filter only. No hosted search service.

### 3.11b Authored knowledge graph

- **Build:** `buildAuthoredKnowledgeGraph` in `@x12i/docify-core` from concepts/guides/relationships/cluster links.
- **Files:** root + agent `GRAPH.json` and `GRAPH_REPORT.md` (`provenance: authored`).
- **CLI:** `docify graph emit|report|query|path`.
- **SDK:** `graph()`, `neighbors()`, `path()`, `queryGraph()`.
- **UI:** `/explore` loads `GRAPH.json` for degrees, god nodes, orphans, incomplete hubs.
- **Optional sidecar:** `docify graphify check|extract|suggest` wraps external Graphify CLI — never required for build.

### 3.12 Version / footer stamps

`packages/docify-export/src/docs-stamp.ts`:

- Resolves knowledge package version from `site.knowledgePackage`.
- Resolves platform version from `@x12i/docify-export`’s own `package.json`.
- Stamps `packageVersion`, `updatedAt` (= `generatedAt`), `platformVersion` onto `site.json` and agent manifest.

Footer rendering:

- Server HTML: `renderFooter` in `md-to-page.ts`.
- Client shells: `renderSiteFooter` / `formatFooterMeta` in `app.js`.

### 3.13 Harden + serve pipeline

| Step | API / script | Behavior |
|---|---|---|
| Bundle | `buildContentBundle` | Full content + assets + knowledge HTML |
| Assemble | `assembleWebTree` | Deployable `dist/web` |
| Guard | `injectServeGuard` | Inserts serve-notice script on pages with root-absolute assets |
| Verify | `verifyWebAssets` | Missing/empty CSS/JS = **fail**; images = warnings; unguarded absolute refs = fail |
| Smoke | `smokeTestServedSite` | HTTP GET `/`, `/assets/site.css`, `/assets/extras.css`, `/app.js` |
| Serve | `startDocifyServer` / `runDocifyDocs` / `docify serve` / dogfood `scripts/docs.mjs` | Spawn `docify-web`, wait, smoke, optional browser open |

`REQUIRED_SHELL_ASSETS` = `assets/site.css`, `assets/extras.css`, `app.js`.

Dogfood default port in `docs.mjs` is often **4174**; CLI/default web bin uses **4173** — check the script you run.

### 3.14 Screenshots vs web UI

`@x12i/docify-screenshots` is optional. Bundle may include `screenshots/<bookId>/` + `screenshots-status.json`. Missing images are **warnings** in `verifyWebAssets`, not shell failures. Capture tooling is not part of the runtime web chrome.

### 3.15 Files to know by heart (web)

```
packages/docify-web/public/app.js
packages/docify-web/public/read.html
packages/docify-web/public/agents.html
packages/docify-web/bin/docify-web.js

packages/docify-export/src/build-bundle.ts
packages/docify-export/src/assemble-web.ts
packages/docify-export/src/harden-web.ts
packages/docify-export/src/serve-site.ts
packages/docify-export/src/docs-stamp.ts
packages/docify-export/src/emit-knowledge.ts

packages/docify-render/src/md-to-page.ts
packages/docify-render/src/render-knowledge.ts
packages/docify-render/src/md-to-casefile.ts
packages/docify-render/src/serve-notice.ts

packages/docify-theme/{tokens,site,book,extras}.css

data/site.json
site-pages/*.md
scripts/build-bundle.mjs
scripts/docs.mjs
```

---

## 4. Build → agent package (second surface)

After `dist/bundle` exists:

- `emitOpenKnowledge` writes agent tree (`agent/`, packs, indexes).
- Dogfood `scripts/build-knowledge.mjs` embeds the bundle into `packages/docify/src/generated/bundle.ts` and mirrors open MD into `packages/docify-docs/files/`.
- `@x12i/docify-sdk` `createDocifySdk` exposes `meta()`, books, use cases, knowledge getters, search over embedded `SEARCH.json`, and a `files` map.

Agents should prefer platform CLI/APIs (`docify validate|build|serve|verify|publish|release`) over one-off product scripts — see root `README.md`.

---

## 5. Other packages (enough to extend safely)

### docify-core

- Schemas: catalog, use cases, site config, site pages, sequences, agent manifest, knowledge types.
- `define*` constructors for typed authoring.
- Load JSON + YAML front-matter site pages; `loadKnowledgeLibrary(contentRoot)`.
- Validate: id uniqueness, use-case chapter slugs, sequence links, diagram `textAlternative` / `howToRead`, README shape, understanding fields.

### docify-export (beyond web)

- `emitOpenKnowledge`, `buildDocifyLibrary`, `checkPackageCompleteness`
- Cloudflare: `createDocifyPublisher` (`publish connect|whoami|setup|preflight|deploy`)
- Release: `DOCIFY_PUBLISH_ORDER`, `planDocifyRelease`, `bumpDocifyPackages`, `publishDocifyPackagesOrdered`

### CLI (`packages/docify/src/cli.ts`)

`init`, `scaffold`, `validate`, `build`, `serve`, `verify assets|package`, `product-site derive|review|approve|drift`, `publish *` (including `publish product-site preflight|deploy` with copy approval gate), `release *`, plus SDK shortcuts when linked as a knowledge package.

**Product-site copy:** marketing copy is derived from the product's docs (`derive`), reviewed with the owner (agent-mediated ask — never silent auto-approve), then `approve`d. Publish fails on `placeholder` / `derived` / `gap`. Specs: `packages/docify-mini-site/docs/COPY-AUTHORING.md`.

---

## 6. Extension seams (where to add features)

### New web pages / UI

1. **Authored route:** add `site-pages/foo.md` with a `PageKind` + `route`. Extend `PageKindSchema` + `renderSitePageHtml` if the kind or section is new.
2. **Shell that must override generation:** add HTML under `docify-web/public/` **and** add basename to `keepPublicHtml` in `assembleWebTree` callers.
3. **Client behavior:** extend `app.js` (`hydrateX` + wire from `hydratePage` or knowledge `shell(..., { hydrate })`).
4. **Styles:** add to `extras.css` / `site.css` (shared across all products).
5. **Nav:** `data/site.json` `nav` / `footerLinks`.

### New content types

1. Zod + `define*` + loader in **core**  
2. Emit MD + search records + packs in **`emit-knowledge.ts`** (tiered What-is / How-to / Examples; INDEX naming)  
3. HTML in **`render-knowledge.ts`** + `writeKnowledgeSitePages`  
4. Optional `scaffold` in CLI + `docify gaps` / `--strict-topics`  
5. Rules in `validate.ts` (link integrity; soft topic-completeness gaps)  
6. SDK accessors in `create-sdk.ts`

**Methodology:** Concept = What is… (topic hub: `guideIds` + `exampleIds`); Guide = How to… (`conceptIds`). Tiers: glance → what/why → mental model → depth → evidence → boundaries. See `04-for-agents/developers/authoring-method.md`.

### New render behaviors

- Book case-file / callouts → `md-to-casefile.ts`  
- Site sections → `SectionSchema` + `renderSection` in `md-to-page.ts`  
- In-browser reader → `read.html`  
- Serve notice → `serve-notice.ts` / harden-web

### New CLI commands

Add usage + dispatcher in `cli.ts`; call **export** (or core/render) APIs — do not invent parallel product scripts.

---

## 7. Intentional non-goals / current limits

1. **No repository discovery** — authors declare truth; Docify packages and presents it.
2. **No per-product theme/web forks** — brand via `site.json` / catalog colors only.
3. **Knowledge packages ≠ production runtime** — always `devDependency`.
4. **No hosted search** — client filter over `SEARCH.json`.
5. **`file://` unsupported** for the styled site — absolute `/assets/*` by design; serve guard is intentional.
6. **PDF optional** — `wkhtmltopdf` if present; `DOCIFY_PDF=0` / `EBOOKS_PDF=0` skips.
7. **Screenshots optional** — missing images warn, don’t fail shell verify.
8. **Relationships are authored** — `/explore` and `GRAPH.json` come from declared links / topic cluster fields, not repository discovery. Optional Graphify (or similar) is an authoring sidecar (`docify graphify *`); never product publish truth.
9. **Product READMEs must not become Docify manuals** — two-line template enforced.
10. **Dogfood Cloudflare publish** may be stubbed (`docs:publish` points at Memorix publish until a project exists).
11. **Reader Markdown is intentionally minimal** (`markdownLite`) — full GFM lives in case-file / knowledge HTML via `marked`.
12. **Legacy naming** still appears (`createEbooksSdk`, `EBOOKS_*` env) — treat as aliases during migration.

---

## 8. How to brief an expert quickly

Hand them this file plus:

1. A built `dist/web` (or `npm run docs` in `x12i-docify`) so they can click the live surface.  
2. `packages/docify-web/public/{app.js,read.html}` and `packages/docify-render/src/md-to-page.ts` as the three “change these for UI” anchors.  
3. One product library (`memorix-docs`) to show that content + `site.json` are the only intended product deltas.

When proposing a feature, answer:

- Does it belong in **generated pages**, a **kept shell**, **app.js**, **theme**, or a **new content type** (core → emit → render → SDK)?  
- Does it preserve **one design system** and **dual audience** (web + open Markdown)?  
- Does `verifyWebAssets` / smoke still pass with absolute asset URLs?

---

## 9. Quick command cheat sheet

```bash
cd x12i-docify
npm run build && npm run build:docs && npm run docs:check
npm run docs                 # serve dogfood site

# From a product library (pattern)
docify validate .
docify build .
docify graph report
docify graphify check            # optional external code map
docify serve [--port 4173] [--no-open] [--no-smoke]
docify verify assets dist/web
docify publish …             # Cloudflare (credentials outside repo)
docify release plan|bump|publish
```

Platform APIs agents/humans should import from `@x12i/docify-export` rather than reinvent:  
`runDocifyDocs`, `startDocifyServer`, `assembleWebTree`, `injectServeGuard`, `verifyWebAssets`, `smokeTestServedSite`, `createDocifyPublisher`, release helpers — listed in [`README.md`](./README.md).
