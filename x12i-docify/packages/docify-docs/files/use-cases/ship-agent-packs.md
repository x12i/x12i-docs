# Ship agent markdown and knowledge SDK

> **Use case id:** `ship-agent-packs`
> **Goal:** Export MD packs, agent-manifest.json, and a product @…-docs package for npm i -D.
> **Audiences:** developers
> **Tags:** agents, sdk

## Reading path

1. **For Agents** (developers) → chapters: `1-best-form-for-agents`, `2-discovery`, `3-knowledge-sdk`, `4-install-contract`

## From: For Agents — 1. Best form for agents

Agents should use **structured Markdown** and **packages**, not the HTML reader:

| Artifact | Role |
|---|---|
| Per-book `.md` | Full `BOOK.md` export |
| Use-case packs | Assembled MD for a task |
| `.chapters.json` | Chapter slug → title index |
| `agent-manifest.json` | Discovery map of all downloads |
| `SEARCH.json` | Text over authored records |
| `GRAPH.json` / `GRAPH_REPORT.md` | Authored product knowledge graph + hub/orphan report |
| Knowledge SDK | `listUseCases`, `getUseCaseMarkdown`, `graph()`, `neighbors()`, `path()` |

---

## From: For Agents — 2. Discovery

Without the SDK:

1. Open `/agent-manifest.json` on the deployed web app
2. Prefer `INDEX.md`, `SEARCH.json`, and `GRAPH.json` for orientation
3. Follow `downloads/` paths for MD packs
4. Prefer chapter indexes when slicing context

With the SDK: install the product knowledge package and call the typed helpers. For relationship questions use `graph()` / `neighbors(id)` / `path(a, b)` — not HTML scraping.

**Boundary:** optional repository code maps (e.g. Graphify) are authoring sidecars only. They are not product truth and must not be auto-imported into knowledge packages. See concept `code-map-vs-product-knowledge` and guide `suggest-topics-from-code-map`.

---

## From: For Agents — 3. Knowledge SDK

Platform factory: `@x12i/docify-sdk` → `createEbooksSdk(bundle)`.

Product packages pre-wire a bundle (catalog, use cases, site, manifest, embedded files). Example:

```ts
import { memorixDocs } from "@x12i/memorix-docs";

const pack = memorixDocs.getUseCaseMarkdown("client-first-read-write");
const book = memorixDocs.getBookMarkdown("02-runtime-data-client", "developers");
const hits = memorixDocs.listUseCases({ audience: "developers", tag: "http" });
const path = memorixDocs.path?.("concept-a", "guide-b"); // when package embeds GRAPH.json
```

This platform’s own package is `@x12i/docify` (`docify`) — the docs of docify itself.

---

## From: For Agents — 4. Install contract

Knowledge packages document the product for tools and agents. They are **not** a production runtime dependency.

```bash
npm i -D @x12i/docify         # this platform’s docs
npm i -D @x12i/memorix-docs   # Memorix product example
```

Export pipeline (`@x12i/docify-export`) emits MD + manifest + authored graph alongside the web bundle. Stable use-case IDs keep agent prompts reproducible.

Start-here version with the full why/when: [Getting Started & Tutorials — Installation for agents](../../06-getting-started-and-tutorials/developers/BOOK.md).

## Also see

- **For Agents** (`04-for-agents`) — MD packs, chapter indexes, agent-manifest.json, and createEbooksSdk — install knowledge as a devDependency.

---

_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._
