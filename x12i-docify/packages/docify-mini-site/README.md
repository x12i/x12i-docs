# Docify Product Site Feature

Turn any Docify product library into a **business-value mini-site** — not the docs chrome, a product surface focused on features, stories, values, and conversion.

**Implemented package:** [`@x12i/docify-product-site`](../docify-product-site/) (promoted into the Docify platform packages).  
**Living specs:** [`docs/`](./docs/) (`FR-SPEC.md`, `CONTENT-MODEL.md`, `GENERATION.md`, `PUBLISHING.md`).

## What you get

| Path | Purpose |
|---|---|
| [`docs/FR-SPEC.md`](./docs/FR-SPEC.md) | Full functional requirements for Docify |
| [`docs/CONTENT-MODEL.md`](./docs/CONTENT-MODEL.md) | MD/YAML authoring model (features, stories, values, PlantUML sections, …) |
| [`docs/GENERATION.md`](./docs/GENERATION.md) | How MD → static site is built and published |
| [`docs/PUBLISHING.md`](./docs/PUBLISHING.md) | Cloudflare subdomain model (`product.domain`, no `docs.` prefix) |
| [`reference/decomposition/`](./reference/decomposition/) | Map from original pages → parts/sections |
| [`../docify-product-site/`](../docify-product-site/) | Template SDK (schemas via core, parts, theme, render) |
| [`scaffold/product-site/`](./scaffold/product-site/) | Product content tree authors fill in |

## Quick start

```bash
cd x12i-docify
npm run build
docify scaffold product-site ./my-product-site
docify validate product-site ./my-product-site
DOCIFY_PLANTUML_STUB=1 docify build product-site ./my-product-site
docify serve product-site ./my-product-site --port 4175
# or dogfood scaffold:
npm run build:product-site && npm run product-site
```

PlantUML sections/diagrams render to **local SVG** at build time (`plantuml` on PATH, `DOCIFY_PLANTUML_CMD`, or `DOCIFY_PLANTUML_STUB=1` for CI stubs). No remote PlantUML servers.

## Status

Phase 1 MVP wired into the platform (core load/validate, export build/serve/verify, CLI, PlantUML section). Cloudflare product-site publish reuses the docs publisher pattern when `publish.enabled` is true.
