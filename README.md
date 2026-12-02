# x12i docs

Docify and the product ebook libraries that use it. Memorix runs without this repo. Publish the knowledge packages from here.

| Folder | Role |
|--------|------|
| `x12i-docify` | Docify toolchain (`@x12i/docify`, `@x12i/docify-core`, export, theme, web) |
| `memorix-docs` | Memorix ebooks and `@x12i/memorix-docs` |
| `opx-docs` | OpX ebooks and `@x12i/opx-docs` |
| `magit-sdk-usecase` | Magit SDK use-case site and `@x12i/magit-sdk-usecase-docs` |
| `made-easy-docs` | Made Easy ebooks and `@x12i/made-easy-docs` |

`docify.config.json` at this root is the Memorix docs publish config. OpX and the Magit use case keep their own configs inside their folders. Each product still resolves Docify as a sibling (`../x12i-docify`).

KnowX docs stay in `../knowx` and import Docify from this repo.

This repo was split out of `memorix-mono-repo`. History before the split stays in that repository.

## Center

`@x12i/docifier` pushes a built library into the hybrid database. `@x12i/docifier-reader` reads one package or many, with the same SDK methods as `createDocifySdk`. Validate, build, serve, and Cloudflare Pages publish keep working when `center` is absent.

Centric commands need the hybrid Access keys (`HYBRID_DB_API_URL`, `HYBRID_DB_CLIENT_ID`, `HYBRID_DB_SECRET`, or the `DOCIFY_*` aliases in `.env.example`). `CF_STOREID` does not authenticate. Which libraries belong to this repo’s center is `docifier.center.json`. Each product’s `docify.config.json` `center` block names the npm package and slug. Secrets stay in the environment.

```bash
npm i -g @x12i/docifier
docifier center check
docifier push --all
docifier install -g @x12i/memorix-docs
docifier mcp
```

`install` without `-g` writes `./.docifier/packages.json`. `install -g` writes `%USERPROFILE%\.docifier\packages.json`. The markdown stays in the hybrid database. Resolution is the project pin, then the global pin, then the latest version of that slug in the center. `@x12i/nexum` 2.0.1 mints catalog node ids and the draft graph stored in `docify_nodes` / `docify_edges`.
