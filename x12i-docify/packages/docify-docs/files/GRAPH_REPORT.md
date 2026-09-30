# docify — knowledge graph report

Generated: `2026-08-05T09:51:16.933Z`
Provenance: **authored** (product knowledge only — not a repository / code map)

## Summary

- Nodes: 30
- Edges: 71
- Orphans (degree 0): 4
- Incomplete topic hubs: 0
- Connected communities: 10

## God nodes (most connected)

- `explicit-authoring` (concept) — **Explicit authoring** — degree 21
- `open-markdown` (concept) — **Open Markdown baseline** — degree 14
- `what-is-how-to-cluster` (concept) — **What-is / How-to topic cluster** — degree 14
- `code-map-vs-product-knowledge` (concept) — **Code map vs product knowledge** — degree 12
- `author-a-topic-cluster` (guide) — **Author a What-is / How-to topic cluster** — degree 12
- `scaffold-concept` (guide) — **Scaffold a concept page** — degree 10
- `suggest-topics-from-code-map` (guide) — **Suggest topics from a code map** — degree 9
- `guide-vs-scenario` (concept) — **Guides vs scenarios vs journeys** — degree 8
- `topic-cluster-frontmatter` (example) — **Topic cluster link fields** — degree 8
- `product-site-copy-policy` (concept) — **Product-site copy is derived, then approved** — degree 5
- `derive-approve-product-site-copy` (guide) — **Derive and approve product-site copy** — degree 5
- `choose-content-type` (scenario) — **Choose the right Docify content type** — degree 4

## Incomplete topic hubs

_All concept hubs report complete for gap matrix fields._

## Orphan nodes (no edges)

- `auth-flow` (plantuml) — Authentication flow
- `docify` (glossary) — Docify
- `search-json` (glossary) — SEARCH.json
- `06-getting-started-and-tutorials` (book) — Getting Started & Tutorials

## One-way `relatedTo` edges

- `guide-vs-scenario` → `explicit-authoring`
- `code-map-vs-product-knowledge` → `what-is-how-to-cluster`
- `product-site-copy-policy` → `explicit-authoring`
- `scaffold-concept` → `explicit-authoring`
- `scaffold-concept` → `what-is-how-to-cluster`
- `author-a-topic-cluster` → `what-is-how-to-cluster`
- `author-a-topic-cluster` → `scaffold-concept`
- `suggest-topics-from-code-map` → `code-map-vs-product-knowledge`
- `suggest-topics-from-code-map` → `author-a-topic-cluster`
- `suggest-topics-from-code-map` → `scaffold-concept`
- `derive-approve-product-site-copy` → `product-site-copy-policy`
- `derive-approve-product-site-copy` → `explicit-authoring`
- `guide-vs-scenario` → `explicit-authoring`
- `docify-dual-audience` → `explicit-authoring`
- `docify-dual-audience` → `open-markdown`
- `orient-docify` → `00-platform-overview`
- `map-packages` → `01-packages`
- `wire-product-library` → `02-authoring`
- `wire-product-library` → `05-design`
- `ship-human-site` → `03-for-humans`
- `ship-agent-packs` → `04-for-agents`
- `keep-one-design` → `05-design`

## Using this graph

- Prefer `GRAPH.json` for neighbor / path queries (SDK: `graph()`, `neighbors()`, `path()`).
- Prefer `SEARCH.json` for text search and `INDEX.md` for browsing.
- Code topology tools (e.g. Graphify) are optional authoring sidecars — never product truth.
