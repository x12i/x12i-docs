# Wire a product docs library

> **Use case id:** `wire-product-library`
> **Goal:** Add books, data/*.json, site-pages, and build scripts in another monorepo without forking theme or web.
> **Audiences:** developers, builders
> **Tags:** authoring, getting-started

## Reading path

1. **Authoring a Library** (developers) → chapters: `1-recipe`, `2-content-layout`, `3-data-contracts`, `4-build-pipeline`

## From: Authoring a Library — 1. Recipe

1. Depend on `@x12i/docify-{core,theme,render,export,sdk,web}` — do **not** fork theme or web app.
2. Author books as `NN-slug/{audience}/BOOK.md`.
3. Add product data:
   - `data/site.json` — `product`, `brand`, `brandAccent`, `siteUrl`, `knowledgePackage`
   - `data/catalog.json` — roles, families, books (kickers / colors / titles)
   - `data/use-cases.json` — task → book + chapter slugs
4. Add `site-pages/*.md` with YAML front-matter (`product-home`, `docs-home`, …).
5. Wire build scripts to import platform packages (see `memorix-docs/scripts/` or `x12i-docify/scripts/`).
6. Publish `@your-scope/<product>-docs` as a **devDependency** knowledge SDK.
7. Deploy `dist/web` for humans; ship MD + `agent-manifest.json` for agents.

---

## From: Authoring a Library — 2. Content layout

```
<product>-docs/
  README.md                 # TWO LINES ONLY — see below
  data/{site,catalog,use-cases}.json
  site-pages/*.md
  NN-slug/
    developers/BOOK.md
    builders/BOOK.md          # optional twin
    site-pages/landing.md
    diagrams/ … screenshots/
  packages/<product>-docs/    # published knowledge SDK
    README.md                 # TWO LINES ONLY — see below
  scripts/build-bundle.mjs
  scripts/build-knowledge.mjs
  scripts/docs.mjs
```

### READMEs (two lines only)

Product docs libraries **must not** turn `README.md` into a Docify manual. Use the templates from `@x12i/docify-core` (`libraryRootReadme`, `knowledgePackageReadme`) — `docify init` writes them:

1. Title line (`# …`)
2. One pointer: humans (`npm run docs`) / agents (`npm i -D <pkg>`) / built with Docify — how-to lives in Docify, not here

`docify validate` warns when root or knowledge-package READMEs grow past that shape (sections, code fences, missing Docify mention).

---

## From: Authoring a Library — 3. Data contracts

| File | Owns |
|---|---|
| `site.json` | Brand chrome, accent CSS colors, nav, knowledge package name |
| `catalog.json` | Roles (`developers` \| `builders`), families, book metadata |
| `use-cases.json` | Stable use-case ids + reading paths (bookId, audience, chapter slugs) |

Chapter slugs are produced by slugifying `##` headings in `BOOK.md`. Broken use-case paths **fail the bundle build**.

---

## From: Authoring a Library — 4. Build pipeline

Typical scripts:

| Script | Job |
|---|---|
| `build-bundle.mjs` | `buildContentBundle` → `dist/bundle` + assemble `dist/web` |
| `build-knowledge.mjs` | Embed downloads + JSON into `packages/<sdk>/src/generated/bundle.ts` |
| `docs.mjs` | Build if needed, `docify-web serve dist/web`, open browser |

Env: set `EBOOKS_PDF=0` or `DOCIFY_PDF=0` to skip PDF when `wkhtmltopdf` is unavailable.

---

## Also see

- **Authoring a Library** (`02-authoring`) — Recipe to ship a product docs library: BOOK.md layout, data/*.json, site-pages, and the build pipeline.
- **Design System** (`05-design`) — Shared theme tokens and surfaces — products change naming and content only.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
