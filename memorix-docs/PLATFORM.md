# Reusing the docify platform in another monorepo

Platform lives at monorepo root: [`../x12i-docify`](../x12i-docify). This folder is the **Memorix implementation** (content + `@x12i/memorix-docs` knowledge SDK).

**Dual audience:** humans use the web app; agents use Markdown downloads and the knowledge SDK (`npm i -D`). Platform positioning copy: [`../x12i-docify/site/`](../x12i-docify/site/).

1. Depend on `@x12i/docify-{core,theme,render,export,sdk,web}` from `x12i-docify` — do **not** fork theme or web app.
2. Author `NN-slug/{audience}/BOOK.md`.
3. Add product data:
 - `data/site.json` — `product`, `brand`, `brandAccent`, `siteUrl`, `knowledgePackage`, optional `accent` / `nav` / `footerLinks`
 - `data/catalog.json` — roles, families, books
 - `data/use-cases.json` — task → book + chapter slugs
 - `site-pages/*.md` — YAML front-matter pages (`product-home`, `docs-home`, …)
4. Wire build scripts to import from `x12i-docify/packages/*` (see `scripts/` here).
5. Publish `@your-scope/<product>-docs` as a **devDependency** knowledge SDK; deploy `dist/web` for humans and MD + `agent-manifest.json` for agents.

See also: [Getting started (platform)](../x12i-docify/site/getting-started.md) · [For agents](../x12i-docify/site/for-agents.md) · [For humans](../x12i-docify/site/for-humans.md).
