# Getting Started & Tutorials — Developers

**Audience:** Engineers adopting docify in a monorepo — from first install to a published knowledge package.
**Twin:** [Builders version](../builders/BOOK.md)
**Related:** [Platform Overview](../../00-platform-overview/developers/BOOK.md) · [Authoring](../../02-authoring/developers/BOOK.md) · [For Agents](../../04-for-agents/developers/BOOK.md)

---

## 1. Installation for agents

The single most useful thing you can do for AI tooling in your monorepo is install the docs **knowledge package** as a devDependency:

```bash
npm i -D @x12i/docify              # docs of the docify platform itself
npm i -D @x12i/<product>-docs      # docs of your product (e.g. @x12i/memorix-docs)
```

### Why install it

- **Versioned product truth for agents.** Cursor / Codex / CI agents get a pinned, updatable knowledge surface instead of stale prompts or scraped HTML.
- **Structured Markdown, not web pages.** The package ships per-book MD, chapter indexes (`.chapters.json`), use-case packs, and `agent-manifest.json`.
- **Typed discovery.** `listUseCases`, `getBookMarkdown`, `getUseCaseMarkdown` answer “which book / chapter?” without hallucinated paths.
- **Knowledge stays out of prompts.** Product truth lives in a package you upgrade like any dependency.

### Who needs what

| You are… | Install |
|---|---|
| Human reading docs | Nothing — use the website |
| AI agent / tooling / CI | `npm i -D @…-docs` (knowledge package) |
| Engineer wiring a docs library | `npm i @x12i/docify-{core,theme,render,export,sdk,web}` |

### The devDependency rule

Knowledge packages are **documentation for tools** — never a production runtime.

- Do: `devDependencies`, pinned or caret versions, wired into agent rules/skills.
- Do not: put `@…-docs` in `dependencies`, import it from shipped product code, or fork its content.

Point your agent at the package after install — e.g. a repo rule like “consult `@x12i/<product>-docs` (`node_modules/@x12i/<product>-docs`) before answering product questions.”

---

## 2. Getting started

The fastest working loop on this dogfood library:

```bash
cd x12i-docify
npm run docs            # build if needed, serve, open browser (port 4174)
npm run docs:rebuild    # force rebuild
npm test                # platform package tests
```

What you are looking at:

| Path | Role |
|---|---|
| `packages/docify-*` | Platform (schemas, theme, render, export, SDK, web) |
| `NN-slug/{audience}/BOOK.md` | Ebooks (H2 = chapter) |
| `site-pages/*.md` | YAML front-matter site pages |
| `data/{catalog,use-cases,sequences,site}.json` | Catalog, tasks, journey, chrome |
| `dist/web` | The built human site |

For a product library (e.g. `memorix-docs/`), the same layout applies — it depends on the platform packages and never forks theme or web UI.

---

## 3. Best practice — authoring order

Build a docs library in this order. Each step feeds the next; skipping ahead produces broken links and orphan pages.

1. **Site identity** — `data/site.json`: product, brand, `knowledgePackage`, accents.
2. **Catalog skeleton** — `data/catalog.json`: roles, family, book ids + dirs (books may start `coming-soon`).
3. **Books** — `NN-slug/{developers,builders}/BOOK.md` with clear `##` chapter titles (slugs come from them).
4. **Landings** — `NN-slug/site-pages/landing.md` per book.
5. **Use cases** — `data/use-cases.json`: task → book + real chapter slugs.
6. **Journey** — `data/sequences.json`: the ordered start-to-finish path, required vs optional steps.
7. **Site pages** — home, getting started, journey, catalog, use cases.
8. **Build + validate** — `npm run docs:rebuild`; the bundle fails on unknown books or chapter slugs.
9. **Publish** — web tree for humans, `@…-docs` for agents.

The rule of thumb mirrors the platform’s own pipeline story: declare **nouns** (books, chapters) before **paths** (use cases, journey) before **surfaces** (site pages).

---

## 4. Tutorial — run the docs site

Goal: see the dogfood site served locally.

1. `cd x12i-docify && npm run build` — compile platform packages.
2. `npm run docs` — builds the content bundle into `dist/bundle`, assembles `dist/web`, serves on port 4174.
3. Open `/docs`, `/getting-started`, `/journey`, `/catalog` and one book landing.
4. Check `/agent-manifest.json` and `/sequences.json` — those are the agent-facing artifacts.

If a page 404s, the bundle didn’t emit it — rerun `npm run docs:rebuild` and read the build error; it names the missing book/chapter.

---

## 5. Tutorial — author a book

Goal: add one book and see it everywhere.

1. Create `NN-slug/developers/BOOK.md` (and `builders/` if dual-audience). Every `##` becomes a chapter slug.
2. Add `NN-slug/site-pages/landing.md` (`page: book-landing`, `bookId`).
3. Register the book in `data/catalog.json` (id, audiences, kicker, title, blurb, color, dir).
4. Reference it from `data/use-cases.json` and, if it belongs on the path, `data/sequences.json` — use exact chapter slugs.
5. `npm run docs:rebuild` — validation fails loudly on wrong ids or slugs.
6. Verify: catalog row, landing page, reader chapters, MD download.

---

## 6. Tutorial — publish the knowledge package

Goal: ship `@…-docs` so agents can install it.

1. `npm run build:docs` — regenerates the content bundle and the generated `src/generated/bundle.ts` of the knowledge package.
2. `npm test` — the knowledge package tests assert books/use cases resolve.
3. Publish from the monorepo (see `scripts/publish-docify.sh` at repo root).
4. Consumers install with `npm i -D @…-docs` and wire it into their agents (chapter 1).

---

## 7. Where to go next

| Need | Book |
|---|---|
| Platform map | [Platform Overview](../../00-platform-overview/developers/BOOK.md) |
| Package responsibilities | [Packages](../../01-packages/developers/BOOK.md) |
| Full authoring contract | [Authoring a Library](../../02-authoring/developers/BOOK.md) |
| Agent artifacts in depth | [For Agents](../../04-for-agents/developers/BOOK.md) |
| Visual rules | [Design System](../../05-design/developers/BOOK.md) |

Or take the interactive path: open **/journey** on the docs site.
