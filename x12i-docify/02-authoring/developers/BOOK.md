# Authoring a Library — Developers

**Audience:** Engineers scaffolding a product docs library on docify.  
**Twin:** [Builders version](../builders/BOOK.md)  
**Reference:** `memorix-docs/` in this monorepo · this dogfood tree under `x12i-docify/`

---

## 1. Recipe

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

## 2. Content layout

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

## 3. Data contracts

| File | Owns |
|---|---|
| `site.json` | Brand chrome, accent CSS colors, nav, knowledge package name |
| `catalog.json` | Roles (`developers` \| `builders`), families, book metadata |
| `use-cases.json` | Stable use-case ids + reading paths (bookId, audience, chapter slugs) |

Chapter slugs are produced by slugifying `##` headings in `BOOK.md`. Broken use-case paths **fail the bundle build**.

---

## 4. Build pipeline

Typical scripts:

| Script | Job |
|---|---|
| `build-bundle.mjs` | `buildContentBundle` → `dist/bundle` + assemble `dist/web` |
| `build-knowledge.mjs` | Embed downloads + JSON into `packages/<sdk>/src/generated/bundle.ts` |
| `docs.mjs` | Build if needed, `docify-web serve dist/web`, open browser |

Env: set `EBOOKS_PDF=0` or `DOCIFY_PDF=0` to skip PDF when `wkhtmltopdf` is unavailable.

---

## 5. Humans vs agents after build

| Output | Audience |
|---|---|
| `dist/web` static app | Humans |
| `downloads/*.md`, chapter JSON, `agent-manifest.json` | Agents |
| Published `@…-docs` package | Agents / tooling (`npm i -D`) |
