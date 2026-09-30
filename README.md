# x12i docs

Docify and the product ebook libraries that use it. Memorix runs without this repo. Publish the knowledge packages from here.

| Folder | Role |
|--------|------|
| `x12i-docify` | Docify toolchain (`@x12i/docify`, `@x12i/docify-core`, export, theme, web) |
| `memorix-docs` | Memorix ebooks and `@x12i/memorix-docs` |
| `opx-docs` | OpX ebooks and `@x12i/opx-docs` |
| `magit-sdk-usecase` | Magit SDK use-case site and `@x12i/magit-sdk-usecase-docs` |

`docify.config.json` at this root is the Memorix docs publish config. OpX and the Magit use case keep their own configs inside their folders. Each product still resolves Docify as a sibling (`../x12i-docify`).

KnowX docs stay in `../knowx` and import Docify from this repo.

This repo was split out of `memorix-mono-repo`. History before the split stays in that repository.
