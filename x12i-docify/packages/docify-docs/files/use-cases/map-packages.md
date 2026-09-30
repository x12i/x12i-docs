# Map the @x12i/docify-* packages

> **Use case id:** `map-packages`
> **Goal:** Know which package owns schemas, theme, render, export, SDK, web, and screenshots.
> **Audiences:** developers
> **Tags:** packages, npm

## Reading path

1. **Packages** (developers) → chapters: `1-package-table`, `2-dependency-shape`, `3-publish-and-install`

## From: Packages — 1. Package table

| Folder | npm | Role |
|---|---|---|
| `docify-core` | `@x12i/docify-core` | Catalog / use-case / site-page / manifest schemas + loaders |
| `docify-theme` | `@x12i/docify-theme` | Shared site + reader CSS (tokens, site, book, extras) |
| `docify-render` | `@x12i/docify-render` | `BOOK.md` + site-pages → HTML; chapter extract / splice |
| `docify-export` | `@x12i/docify-export` | Content bundle builder (downloads, landings, agent-manifest) |
| `docify-sdk` | `@x12i/docify-sdk` | `createEbooksSdk(bundle)` knowledge SDK factory |
| `docify-web` | `@x12i/docify-web` | Shareable static web app + `docify-web serve` |
| `docify-screenshots` | `@x12i/docify-screenshots` | Shot lists, placeholders, capture helpers |
| `docify` | `@x12i/docify` | Platform docs knowledge SDK (dogfood — docs of docify itself) |

---

## From: Packages — 2. Dependency shape

```mermaid
flowchart LR
  Core[docify-core]
  Theme[docify-theme]
  Render[docify-render]
  Export[docify-export]
  Sdk[docify-sdk]
  Web[docify-web]
  Shots[docify-screenshots]
  Dogfood["@x12i/docify"]
  Render --> Core
  Export --> Core
  Export --> Render
  Sdk --> Core
  Web --> Theme
  ProductDocs[product-docs build] --> Export
  ProductDocs --> Web
  ProductSdk["@…-docs"] --> Sdk
  Dogfood --> Sdk
```

- **Humans** consume `docify-web` + theme assets from the assembled `dist/web`.
- **Agents** consume MD packs from the bundle and/or a published product knowledge SDK built on `docify-sdk`.
- **`@x12i/docify`** is this platform’s own knowledge SDK (docs of docify).

---

## From: Packages — 3. Publish and install

From the monorepo (uses root `.npmrc`):

```bash
bash scripts/publish-docify.sh
```

Typical product install:

```bash
npm i @x12i/docify-core @x12i/docify-theme @x12i/docify-render \
      @x12i/docify-export @x12i/docify-sdk @x12i/docify-web
npm i -D @x12i/docify         # this platform’s docs knowledge SDK
npm i -D @x12i/memorix-docs   # example product knowledge SDK
```

In this monorepo, product builds usually **import from source** under `x12i-docify/packages/*/dist` rather than resolving published tarballs during local `npm run docs`.

---

## Also see

- **Packages** (`01-packages`) — Core, theme, render, export, SDK, web, and screenshots — what each package owns.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
