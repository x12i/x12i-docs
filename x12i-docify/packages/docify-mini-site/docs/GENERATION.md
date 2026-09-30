# How Docify generates a product site

## Pipeline

```
loadProductSite(contentRoot)
        │  read data/product-site.json
        │  load content/**/*.md (gray-matter)
        ▼
validateProductSite(model)          # Zod in @x12i/docify-core
        │
        ▼
renderProductSite(model)            # @x12i/docify-product-site + docify-render helpers
        │  for each page:
        │    chrome(head, nav, footer)
        │    for each section: parts[section.type](data, ctx)
        │    write {route}.html
        │  copy theme CSS + client JS → assets/
        │  stamp version / generatedAt
        ▼
dist/product-site/
  index.html
  why.html
  install.html
  …
  assets/
    tokens.css
    product-site.css
    nav.js
    copy.js
  product-site.json                 # stamped runtime config
  SEARCH.slice.json                 # optional merge into main SEARCH.json
  agent/                            # open markdown mirror
```

## Package responsibilities

| Package | New / extend | Responsibility |
|---|---|---|
| `@x12i/docify-core` | extend | Zod schemas, `defineProductSite*`, loaders, validate |
| `@x12i/docify-product-site` | **new** | HTML parts, section renderers, page shell, theme CSS, client JS |
| `@x12i/docify-render` | extend | thin wrappers if shared MD→HTML needed; product-site owns section HTML |
| `@x12i/docify-theme` | extend | optional: import shared reset only; product-site has its own tokens (dark terminal aesthetic) |
| `@x12i/docify-export` | extend | `buildProductSite`, assemble, verify, serve, publish hooks |
| `@x12i/docify` CLI | extend | `scaffold|validate|build|serve|publish product-site` |
| `@x12i/docify-sdk` | extend | `productSite` accessors over embedded bundle |

## Render context

Every part receives:

```ts
type RenderCtx = {
  site: ProductSiteConfig;       // stamped brand + nav
  model: ProductSiteModel;       // all features/stories/values/…
  page: ProductSitePage;
  route: string;
  assetBase: "/assets";          // absolute paths for CF + local serve
  version: { packageVersion?: string; generatedAt: string; platformVersion: string };
};
```

## HTML shell contract

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <!-- fonts, meta, title from seo template -->
  <link rel="stylesheet" href="/assets/tokens.css">
  <link rel="stylesheet" href="/assets/product-site.css">
  <style>:root { /* brand CSS vars from site.brand */ }</style>
</head>
<body style="/* optional CSS vars */">
  <!-- nav part -->
  <!-- page sections -->
  <!-- footer part -->
  <script src="/assets/nav.js" defer></script>
  <script src="/assets/copy.js" defer></script>
</body>
</html>
```

Same absolute-path rules as docs web: `file://` unsupported; serve-guard optional (product sites are usually deployed, but local `docify serve product-site` uses the same guard pattern).

## Resolving refs

```
featureRefs: [safe-publish]
  → model.featuresById.get("safe-publish")
  → card fields: eyebrow/title/summary/href
  → missing → validate error (fail build)
```

## Brand application

1. Defaults from theme `tokens.css`
2. Overrides from `product-site.json` `brand`
3. Injected as `:root { --accent: … }` on each page (or single `brand.css` generated at build)

**Hard rule (Docify):** products do not fork templates or CSS files. Brand + content only.

## Verify steps

| Check | Fail? |
|---|---|
| Required assets present (`tokens.css`, `product-site.css`, `nav.js`) | fail |
| Every nav href resolves | fail |
| Every internal section link resolves | fail |
| Home page exists | fail |
| `publish.hostname` shape | fail if publish enabled |
| Smoke GET `/`, `/assets/product-site.css` | fail on serve |

## CLI surface

```bash
docify scaffold product-site [dir]     # copy scaffold/product-site
docify validate product-site [dir]
docify build product-site [dir] [-o dist/product-site]
docify serve product-site [dir] [--port 4175]
docify verify product-site [dir|dist]
docify publish product-site connect|whoami|setup|preflight|deploy
```

Integration with existing monorepo scripts:

```json
{
  "scripts": {
    "build:product-site": "docify build product-site .",
    "product-site": "docify serve product-site .",
    "product-site:publish": "docify publish product-site deploy"
  }
}
```

## Coexistence with docs build

```
docify build .                  # existing: dist/web + agent bundle
docify build product-site .     # new: dist/product-site
```

Optional umbrella:

```
docify build all .
# runs docs bundle + product-site when product-site/ is present
```

Product-site search records can merge into the docs `SEARCH.json` when both build, tagged with `surface: "product-site"`.
