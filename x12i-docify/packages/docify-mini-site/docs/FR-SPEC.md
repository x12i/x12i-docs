# FR Specification — Docify Product Mini-Sites

**Feature name:** Product Site (working title: `docify-product-site`)  
**Status:** Specified  
**Owner surface:** Docify platform (`x12i-docify`) + product content libraries  
**Primary goal:** Let every Docified product publish a business-value mini-site from Markdown, with optional Cloudflare hosting on `{product}.{domain}` (not `docs.{product}.{domain}`).

---

## 1. Problem

Docify today ships a **docs surface** (books, knowledge, journey, catalog, agent SDK) at hostnames like `docs.memorix.x12i.com`. That surface optimizes for learning and agent consumption.

Products also need a **value surface**: why the product exists, features framed as business outcomes, stories, trust/safety, install, FAQ, guides — the shape demonstrated by the reference marketing site. Today that requires hand-maintained HTML forks, which violates Docify’s rule: *products change naming and content only; they must not fork theme or web shells*.

## 2. Goals

1. Authors manage **features, stories, values, FAQ, guides, commands, and pages** as Markdown in the product library.
2. Docify **generates** a static mini-site from templates (parts/sections) + shared look-and-feel.
3. Optional **Cloudflare Pages** publish to `{subdomain}.{baseDomain}` with **no `docs.` prefix**.
4. Preserve Docify dual-audience contract: humans get HTML; agents get open Markdown + search/SDK hooks.
5. One design system for all product sites; brand via tokens only.

## 3. Non-goals

1. Replacing the existing docs site or reader (`read.html`, books, knowledge indexes).
2. Per-product HTML/CSS forks or theme packages.
3. CMS/UI editor in v1 (files in git remain source of truth).
4. Hosted search service (client or build-time index only).
5. Auto-discovery of product capabilities from application source repos.
6. Interactive demos beyond an optional pluggable client slot (`try`-style pages are out of v1 core; extension point only).
7. Apex domain marketing unrelated to Docify (authors may point DNS anywhere; Docify only deploys the generated tree).

## 4. Personas

| Persona | Need |
|---|---|
| **Product author** | Write MD for features/stories/values; preview locally; publish |
| **Platform engineer** | Extend section types, theme, publish without product forks |
| **Evaluator / buyer** | Understand business value quickly on product hostname |
| **Agent** | Read structured open MD + search hits for product capabilities |

## 5. User stories

### Authoring

- **US-A1** As an author, I can `docify scaffold product-site` in my library and get a valid empty tree.
- **US-A2** As an author, I can add `content/features/*.md` and see them on the home feature strip by reference.
- **US-A3** As an author, I can compose pages from declared section types without writing HTML.
- **US-A4** As an author, I can set brand colors and nav in `data/product-site.json` only.
- **US-A5** As an author, `docify validate product-site` fails fast on broken refs, duplicate ids, bad hostnames.
- **US-A6** As an author, draft content stays out of production builds unless I opt in.

### Build & preview

- **US-B1** As an author, `docify build product-site` emits a complete static tree under `dist/product-site`.
- **US-B2** As an author, `docify serve product-site` serves the site locally with smoke checks.
- **US-B3** As an author, absolute asset paths work the same locally and on Cloudflare.

### Publish

- **US-P1** As an author, I can deploy optionally via `docify publish product-site deploy`.
- **US-P2** As an author, my product site is reachable at `memorix.x12i.com` while docs remain at `docs.memorix.x12i.com`.
- **US-P3** As an author, setup creates/links the Cloudflare Pages project and custom domain.
- **US-P4** As an author, publish is blocked if verify fails or hostname starts with `docs.`.

### Platform

- **US-X1** As a platform engineer, I add a section type in one package and all products gain it.
- **US-X2** As a platform engineer, product-site search records merge into the agent search index.
- **US-X3** As a platform engineer, SDK exposes `productSite` getters without a second packaging pipeline.

## 6. Functional requirements

### FR-1 Content kinds

The system SHALL support the following authored kinds (see `CONTENT-MODEL.md`):

| Kind | Path | Required |
|---|---|---|
| Site config | `data/product-site.json` | yes |
| Pages | `content/pages/*.md` | yes (≥1 home) |
| Features | `content/features/*.md` | recommended |
| Stories | `content/stories/*.md` | optional |
| Values | `content/values/*.md` | optional |
| FAQ groups | `content/faq/*.md` | optional |
| Guides | `content/guides/*.md` | optional |
| Commands | `content/commands/*.md` | optional |

### FR-2 Markdown + YAML

Each content file SHALL use YAML front matter + Markdown body. Loaders SHALL use the same gray-matter / Zod patterns as existing `site-pages`.

### FR-3 Section registry

The renderer SHALL implement the v1 section types listed in `CONTENT-MODEL.md` § Section type registry. Unknown `type` values SHALL fail validation.

### FR-4 Template parts SDK

The package `@x12i/docify-product-site` SHALL expose:

- HTML part functions (or templates) for chrome + each section type
- Shared CSS (`tokens`, `base`, `chrome`, `sections`, `components`, `responsive`)
- Client helpers: mobile nav, copy-to-clipboard
- Public API: `buildProductSiteHtml(model, options)`, `listSectionTypes()`

Products MUST NOT vendor or fork these files.

### FR-5 Look and feel

Visual system SHALL match the reference decomposition:

- Dark surface background, mono accents, Inter + JetBrains Mono
- Sticky nav, drawer mobile nav, terminal blocks, 1px grid cards, feature strip, stages, CTA banner
- Brand overrides via CSS variables from `product-site.json`

### FR-6 Routing

- Each page `route` maps to a static file (`/` → `index.html`, `/why` → `why.html` or `why/index.html` — pick one convention and document; **recommendation:** extensionless-friendly `why.html` matching docs web).
- `pages.json` equivalent `product-pages.json` lists `{ id, route, file, title, kind }` for serve resolution.

### FR-7 Validation

`validateProductSite` SHALL enforce rules in `CONTENT-MODEL.md` § Validation rules. Exit non-zero on failure. Integrate with `docify validate` when product-site tree present.

### FR-8 Build outputs

Build SHALL write:

```
dist/product-site/**
dist/product-site/assets/**
dist/product-site/product-site.json   # stamped
dist/product-site/product-pages.json
dist/product-site/agent/**            # open MD mirror
```

Optional: merge search records into library `SEARCH.json` when building full library.

### FR-9 Version stamping

Reuse docs-stamp pattern: `packageVersion`, `generatedAt`, `platformVersion` on `product-site.json` and footer.

### FR-10 Serve

`docify serve product-site` SHALL:

1. Prefer prebuilt `dist/product-site` or build first
2. Resolve extensionless routes
3. Smoke-test `/` and required CSS
4. Default port **4175** (docs remains 4173/4174)

### FR-11 Publish (optional)

When `publish.enabled` is true:

1. Provider `cloudflare-pages` only in v1
2. Deploy directory = product-site dist
3. Hostname = `{subdomain}.{baseDomain}` without `docs.` prefix
4. Commands: `connect | whoami | setup | preflight | deploy`
5. Reuse credential handling of existing `createDocifyPublisher`
6. Distinct CF project from docs project

When `publish.enabled` is false, deploy SHALL error with guidance to enable config.

### FR-12 Dual audience

- Humans: static HTML site
- Agents: open Markdown under `agent/product-site/**`, search types `product-feature`, `product-story`, `product-value`, `product-faq`, `product-guide`, `product-page`
- SDK: `createDocifySdk` gains `productSite` namespace if bundle includes product-site artifacts

### FR-13 CLI

| Command | Behavior |
|---|---|
| `docify scaffold product-site [dir]` | Copy scaffold; fill product name from config or prompt |
| `docify validate product-site [dir]` | Validate only product-site tree |
| `docify build product-site [dir]` | Build dist |
| `docify serve product-site [dir]` | Serve |
| `docify verify product-site …` | Asset + link checks |
| `docify publish product-site …` | Cloudflare lifecycle |

### FR-14 Scaffold

Scaffold SHALL create the tree under `scaffold/product-site` with placeholder MD demonstrating one feature, one story, one value, home/why/install/faq pages, and example `product-site.json` (publish disabled).

### FR-15 Integration with library layout

Recommended product library layout:

```
memorix-docs/
  data/site.json              # existing docs brand
  data/product-site.json      # new
  site-pages/                 # existing docs pages
  product-site/content/…      # new (or top-level content/ per config)
  …
```

`docify.config` (or convention) SHALL allow configuring `productSite.root` (default `./product-site` or `./` when only product-site).

### FR-16 Accessibility baseline

- Skip-link optional; nav toggle `aria-expanded`
- Color contrast: accent on dark meets WCAG AA for large text labels; body text uses `--text`/`--muted` as in reference
- Semantic `nav`, `main`, `footer`, heading order per page

### FR-17 Security

- No inline third-party scripts except fonts (or self-host fonts later)
- Copy button uses `navigator.clipboard` only
- Publish credentials outside repo
- Serve-guard for absolute assets when opened via `file://` (same philosophy as docs)

### FR-18 Extensibility

New section type checklist (platform):

1. Zod schema in core  
2. Part renderer in `docify-product-site`  
3. CSS in components layer if needed  
4. Docs in CONTENT-MODEL  
5. Scaffold example optional  

Products never add section types locally.

## 7. Data contracts (normative sketches)

### 7.1 Core schemas (Zod)

```ts
// packages/docify-core — product-site.ts
ProductSiteConfigSchema
ProductFeatureSchema
ProductStorySchema
ProductValueSchema
ProductFaqGroupSchema
ProductGuideSchema
ProductCommandSchema
ProductSitePageSchema
ProductSiteSectionSchema  // discriminated union on type
ProductSiteModelSchema    // aggregate
```

`defineProductFeature`, `defineProductStory`, … constructors mirror existing `define*`.

### 7.2 Export API

```ts
// packages/docify-export
loadProductSite(root: string): Promise<ProductSiteModel>
validateProductSite(model: ProductSiteModel): ValidationResult
buildProductSite(opts: { root: string; outDir: string }): Promise<BuildResult>
assembleProductSiteTree(...)
verifyProductSiteAssets(distDir: string)
serveProductSite(opts)
createDocifyPublisher({ target: "product-site" | "docs", ... })
```

### 7.3 Render API

```ts
// packages/docify-product-site
renderProductPage(page, ctx): string
renderSection(section, ctx): string
renderChromeNav(ctx): string
renderChromeFooter(ctx): string
SECTION_RENDERERS: Record<SectionType, Renderer>
```

## 8. Look-and-feel requirements (from reference)

| Element | Requirement |
|---|---|
| Density | Compact mono labels (0.64–0.7rem uppercase tracking) |
| Cards | 1px border grids sharing `var(--border)` as gap color |
| Terminal | macOS-like dots + mono body; line styles ok/err/warn/cmd/dim |
| Nav height | 54px sticky blur |
| Accent CTA | Filled accent button in nav |
| Hero | Split layout: copy left, terminal right (stacks ≤860px) |
| Motion | Minimal; hover surface shifts only |
| No stock illustrations | Typography + terminal + grids carry the brand |

Exact tokens default to reference values; overridable via config.

## 9. Acceptance criteria

1. Scaffold → edit placeholders → validate → build → serve shows home with feature strip driven by MD refs.
2. Changing a feature title in MD updates home and feature page after rebuild — no HTML edit.
3. Brand accent change in JSON updates CSS variables site-wide.
4. `publish.hostname: "docs.memorix.x12i.com"` fails validation.
5. `publish.hostname: "memorix.x12i.com"` with matching subdomain/baseDomain passes.
6. Deploy (staging account) serves `index.html` at custom domain.
7. Agent tree contains feature MD; SDK can list features when bundle embedded.
8. Docs site build still passes unchanged when product-site absent.
9. `verify` fails if `product-site.css` missing.
10. No product-specific selectors or copy remain inside `docify-product-site` package (generics + placeholders only).

## 10. Implementation phases

### Phase 0 — This package (done in feature folder)

- Decomposition map  
- Content model  
- FR + generation + publishing docs  
- Template SDK stubs + theme CSS + scaffold MD  

### Phase 1 — Platform MVP

- Core schemas + validate  
- Render home, page-header, feature-strip, section-intro, terminal, cta-banner, faq, install  
- Build + serve CLI  
- Theme CSS port  

### Phase 2 — Full section registry

- Remaining section types from decomposition  
- Guides, commands, stories, values wiring  
- Search + SDK emission  

### Phase 3 — Publish

- Publisher target `product-site`  
- setup/preflight/deploy  
- Dogfood on one product (e.g. Memorix or xops)  

### Phase 4 — Hardening

- Visual regression smoke  
- a11y pass  
- docs-of-Docify book chapter for product sites  

## 11. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Section registry becomes a second site-pages system | Share MD→HTML utilities; keep product-site sections value-marketing focused |
| Theme drift from docs | Document intentional dual aesthetic; shared reset only |
| Hostname confusion docs vs product | Validation + publish preflight + FR examples |
| Authors write HTML in MD | Only allow MD body in `markdown`/`feature-body` sections; structured sections are data |
| Large nav like reference (15 links) | Nav from config; authors choose fewer links; drawer handles overflow |

## 12. Open questions

1. Should product-site live inside the product docs package repo or a sibling `*-site` repo? **Recommendation:** same library, separate output dir (one version stamp).  
2. Single Cloudflare account/zone assumptions — confirm org standard for `*.x12i.com`.  
3. Whether home `feature-strip` auto-includes all features or only explicit refs (explicit refs are specified).  
4. i18n: out of scope v1.  

## 13. References

- Platform briefing (Docify today) — dual audience, package graph, Cloudflare publish  
- `reference/decomposition/PAGE-MAP.md` — HTML → parts  
- `CONTENT-MODEL.md`, `GENERATION.md`, `PUBLISHING.md`  
- Scaffold under `scaffold/product-site/`  
- Template SDK under `packages/docify-product-site/`  

## 14. What Docify must do with this folder

After review, platform engineers should:

1. **Copy** `packages/docify-product-site` into the monorepo `packages/` and wire workspace `package.json`.
2. **Port** schemas from `src/schemas/*` into `@x12i/docify-core` (or keep re-export).
3. **Implement** loaders/validate/build in `docify-export` per API sketches.
4. **Add** CLI subcommands under `product-site`.
5. **Extend** `createDocifyPublisher` with `target: "product-site"`.
6. **Use** `scaffold/product-site` as the `docify scaffold product-site` source.
7. **Keep** FR + content model as the living spec under Docify docs books (or link this folder until merged).
8. **Dogfood** by migrating one real product’s marketing HTML into MD content.
9. **Do not** commit the original xops HTML copy into the platform package — only generic parts.
10. **Publish** first dogfood site at `{product}.x12i.com` and verify docs remain on `docs.{product}.x12i.com`.
