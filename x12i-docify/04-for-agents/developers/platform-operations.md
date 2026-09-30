# Platform operations for agents

Do **not** re-implement these flows. Use `@x12i/docify` CLI or `@x12i/docify-export` APIs.

## Local preview

```bash
# From a product docs directory (or monorepo with docify.config.json)
docify serve --port 4173
# or product wrapper:
npm run docs
```

This builds if needed (via product scripts), starts `docify-web`, waits until ready, smoke-tests `/assets/site.css`, `/assets/extras.css`, `/app.js`, then opens the HTTP URL.

Never open `dist/web/index.html` via `file://` — pages show a “Serve this site” notice on purpose.

## Asset / package checks

```bash
docify verify assets [webDir] [--serve http://127.0.0.1:4173]
docify verify package [bundleDir]
```

APIs: `verifyWebAssets`, `smokeTestServedSite`, `REQUIRED_SHELL_ASSETS`, `injectServeGuard`, `checkPackageCompleteness`, `assembleWebTree`.

## Cloudflare publish

```bash
docify publish connect      # interactive OAuth (stdio inherited)
docify publish whoami
docify publish setup        # creates or adopts Pages project; use --adopt when hostname already owned
docify publish preflight
docify publish              # production + smokePaths from docify.config.json
```

Config fields: `publish.accountId` (or `CLOUDFLARE_ACCOUNT_ID`), `projectName`, `hostname`, `adoptExistingProject`, `smokePaths`, `build.outputDir`.

API: `createDocifyPublisher(config, { adoptExistingProject?: boolean })`.

### Publish checklist for agents

1. `docify publish connect` once (Wrangler OAuth; credentials stay outside the repo).
2. If `wrangler whoami` / `docify publish whoami` lists **more than one** account, set `publish.accountId` in `docify.config.json` (preflight fails closed until you do).
3. Prefer the **existing** Pages project that already serves `docs.<name>.<domain>` — do not invent a divergent `*-docs` project name. If config `projectName` differs from the hostname owner, pass `--adopt` or set `publish.adoptExistingProject: true`.
4. Build the web tree, then `docify publish` (or the product `docs:publish` wrapper). Failure messages always include Wrangler/spawn text — do not invent a Windows `shell: true` exec wrapper.

`docify init` writes a `docify.config.json` stub with publish fields agents must fill (`projectName`, `hostname`; add `accountId` when multi-account).

## Ordered npm release

```bash
docify release plan
docify release bump patch|minor|major [--filter name]
docify release publish [--dry-run]
```

Order is fixed in `DOCIFY_PUBLISH_ORDER` (core → theme → web → render → screenshots → export → sdk → docify → docify-docs → memorix-docs). Do not invent another order.

Monorepo wrapper: `bash scripts/publish-docify.sh` (builds, then calls `docify release publish`).
