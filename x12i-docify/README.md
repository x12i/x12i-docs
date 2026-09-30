# x12i-docify (platform)

Reusable **information-accessibility** platform for x12i monorepos — author explicitly, validate, render a human site, and pack open Markdown + SDK for agents.

**Expert briefing (Docify today):** [`DOCIFY-TODAY.md`](./DOCIFY-TODAY.md) — system map with deepest detail on the **web stack** (shells, assemble/harden/serve, reader, search, theme, extension seams). Share that file when extending Docify.

Docify does **not** discover product truth from source repositories. Authors write concepts, guides, scenarios, diagrams, and relationships; Docify validates, indexes, renders, and publishes them.

| Audience | Best form | What we ship |
|---|---|---|
| **Humans** | Web app | Journeys, concepts/guides/scenarios, non-iframe reader, search, diagrams — `@x12i/docify-web` (footer shows package version + last updated) |
| **AI agents** | Open Markdown + packages | `INDEX.md`, `SEARCH.json`, packs, `agent-manifest.json` (with `packageVersion` / `generatedAt`), SDK `meta()`, `@x12i/docify-docs` / `@x12i/<product>-docs` |

Knowledge SDKs are **devDependencies**.

**Product library READMEs:** keep root + `packages/<product>-docs` to the two-line Docify pointer templates (`libraryRootReadme` / `knowledgePackageReadme` from `@x12i/docify-core`, written by `docify init`). Do not turn those READMEs into Docify manuals — this README is the platform exception.

## Packages

| Package | npm name | Role |
|---|---|---|
| `docify-core` | `@x12i/docify-core` | Schemas, loaders, `define*`, validate, `docify.config` |
| `docify-theme` | `@x12i/docify-theme` | Shared CSS |
| `docify-render` | `@x12i/docify-render` | Markdown → HTML + file:// serve notice |
| `docify-screenshots` | `@x12i/docify-screenshots` | Shot capture |
| `docify-export` | `@x12i/docify-export` | Bundle, open MD, web harden, serve runner, Cloudflare publisher, release order |
| `docify-sdk` | `@x12i/docify-sdk` | `createDocifySdk` — structured + Markdown |
| `docify-web` | `@x12i/docify-web` | Static web + serve |
| `docify-product-site` | `@x12i/docify-product-site` | Product mini-site templates + theme (business-value surface) |
| `docify` | `@x12i/docify` | Framework CLI + dogfood SDK |
| `docify-docs` | `@x12i/docify-docs` | Dogfood knowledge package |

Product mini-site specs + scaffold: [`packages/docify-mini-site/`](./packages/docify-mini-site/). PlantUML: author `diagrams/*.plantuml.md` or product-site `plantuml` sections; build emits local SVG (`DOCIFY_PLANTUML_STUB=1` for CI without the CLI).

## CLI (agents: prefer these over one-off scripts)

```bash
npm i -D @x12i/docify

docify init ./my-docs
docify scaffold concept my-concept
docify scaffold plantuml auth-flow
docify scaffold product-site ./product-site
docify product-site derive ./product-site   # draft copy from docs (never invent)
docify product-site review ./product-site   # what still needs the owner
docify product-site approve ./product-site --all --by <owner>
docify product-site drift ./product-site    # stale copy after docs change
docify validate ./my-docs
docify validate product-site ./product-site
docify build ./my-docs
docify build product-site ./product-site
docify publish product-site preflight       # fails unless all copy is approved

# Local viewer — builds if needed via product scripts; waits, smokes CSS/JS, opens URL
docify serve [--port 4173] [--no-open] [--no-smoke]
docify serve product-site [--port 4175]

# Fail the build when stylesheets/scripts are missing or unguarded
docify verify assets [webDir] [--serve http://127.0.0.1:4173]
docify verify package [bundleDir]

# Cloudflare Pages (credentials stay outside the repo)
docify publish connect          # interactive OAuth — approve in browser
docify publish whoami
docify publish setup
docify publish preflight
docify publish                  # production deploy + smokePaths
docify publish --preview

# Ordered npm release for platform + product knowledge packages
docify release plan
docify release bump patch|minor|major [--filter name]
docify release publish [--dry-run]
```

Root [`docify.config.json`](../docify.config.json) configures Memorix → `docs.memorix.x12i.com` (accountId, smokePaths, Direct Upload).

## Platform APIs (`@x12i/docify-export`)

Agents should import these instead of reinventing:

| API | Purpose |
|---|---|
| `runDocifyDocs` / `startDocifyServer` / `waitForServer` / `openInBrowser` | Serve + ready wait + optional browser open |
| `verifyWebAssets` / `smokeTestServedSite` / `REQUIRED_SHELL_ASSETS` | Static + HTTP shell checks |
| `injectServeGuard` | file:// “serve this site” notice |
| `assembleWebTree` | Bundle → deployable web tree |
| `checkPackageCompleteness` | Open Markdown contract artifacts |
| `createDocifyPublisher` | Cloudflare connect/setup/deploy/rollback |
| `DOCIFY_PUBLISH_ORDER` / `planDocifyRelease` / `bumpDocifyPackages` / `publishDocifyPackagesOrdered` | Versioned npm release |

## Build

```bash
cd x12i-docify
npm run build && npm run build:docs && npm run docs:check
npm run docs
```
