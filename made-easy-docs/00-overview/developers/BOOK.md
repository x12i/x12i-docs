# Made Easy overview — developers

**Audience:** Engineers producing dual guides with `@x12i/made-easy`.  
**Public samples:** [x12i-sdk/made-easy](https://github.com/x12i-sdk/made-easy) · [x12i-docs packages](https://github.com/x12i/x12i-docs/tree/main/packages/made-easy)  
**npm:** [`@x12i/made-easy`](https://www.npmjs.com/package/@x12i/made-easy)

---

## What it is

Made Easy builds **two editions from one source bundle**: a short human guide and an AI agent guide. Output is HTML, PDF, and pure Markdown (`guide.md`, `agent-guide.md`), plus a journey diagram derived from the guide itself.

Product **source stays private**. Public surface is the Docify/knowledge package, usage samples under `github.com/x12i-sdk/*`, and the guides published in `x12i/x12i-docs`.

---

## Install and init

```bash
npm install -g @x12i/made-easy-cli
made-easy init --recipe sdk.quickstart --subject "ms" --out ./guide
```

Or via the catalog SDK re-export:

```ts
import { validateGuide, buildGuide } from "@x12i/sdk/made-easy";
```

---

## Validate and build

```bash
made-easy validate ./guide --mode release --audience public
made-easy build ./guide --out ./out --mode release --audience public --format md
```

Release builds must not reference private sources (`PUBLICATION_PRIVATE_REFERENCE`). Point public editions at `https://github.com/x12i-sdk/<slug>` usage repos.

---

## Public samples

- Handbook and package job cards: `https://github.com/x12i/x12i-docs`
- Usage example pattern: `https://github.com/x12i-sdk/<package-slug>`
- Catalog discovery: `npx @x12i/sdk` / MCP `x12i_search`
