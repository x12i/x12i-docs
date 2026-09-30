# docify — knowledge index

Package: `@x12i/docify`
Version: `1.7.0`
Updated: `2026-08-05T09:51:16.933Z`
Platform: `@x12i/docify-export@1.7.0`

## How to choose

- **Concept (What is…)** — what it is and why it exists (topic hub)
- **Guide (How to…)** — bounded task procedure linked from a concept
- **Scenario** — state + evidence → which path
- **Use case** — end-to-end outcome
- **Tutorial** — learn by doing
- **Decision** — options and recommended default
- **Example** — verified snippet for a topic cluster
- **Glossary** — short term definition
- **Reference / API** — exact technical detail

## Manifest and search

- `agent-manifest.json`
- `SEARCH.json`
- `GRAPH.json` — authored product knowledge graph (not a code map)
- `GRAPH_REPORT.md` — hubs, orphans, incomplete topic clusters

## Concepts (What is…)

- `explicit-authoring` — **Explicit authoring** — Docify only builds knowledge that authors declare — it never discovers product truth from source. — [concepts/explicit-authoring.md](concepts/explicit-authoring.md)
- `open-markdown` — **Open Markdown baseline** — Every knowledge item ships as readable Markdown plus indexes — the SDK is optional. — [concepts/open-markdown.md](concepts/open-markdown.md)
- `guide-vs-scenario` — **Guides vs scenarios vs journeys** — Guides are How-to procedures; scenarios branch on state; journeys compose an end-to-end outcome. — [concepts/guide-vs-scenario.md](concepts/guide-vs-scenario.md)
- `what-is-how-to-cluster` — **What-is / How-to topic cluster** — Every documented thing is a Concept (What is…) hub with related Guide (How to…) procedures and Examples. — [concepts/what-is-how-to-cluster.md](concepts/what-is-how-to-cluster.md)
- `code-map-vs-product-knowledge` — **Code map vs product knowledge** — Authored GRAPH.json is product truth; optional Graphify code maps are an authoring sidecar only. — [concepts/code-map-vs-product-knowledge.md](concepts/code-map-vs-product-knowledge.md)
- `product-site-copy-policy` — **Product-site copy is derived, then approved** — Marketing copy is a projection of existing docs truth — never invented — and only approved copy is publishable. — [concepts/product-site-copy-policy.md](concepts/product-site-copy-policy.md)

## Guides (How to…)

- `scaffold-concept` — **Scaffold a concept page** — Create a validated What-is concept with problem, why, and mental model. — [guides/scaffold-concept.md](guides/scaffold-concept.md)
- `author-a-topic-cluster` — **Author a What-is / How-to topic cluster** — Create Concept + Guide + Example and link them as one documented thing. — [guides/author-a-topic-cluster.md](guides/author-a-topic-cluster.md)
- `suggest-topics-from-code-map` — **Suggest topics from a code map** — Use optional Graphify extract + docify graphify suggest to draft candidate concepts — then author for real. — [guides/suggest-topics-from-code-map.md](guides/suggest-topics-from-code-map.md)
- `derive-approve-product-site-copy` — **Derive and approve product-site copy** — Draft marketing copy from docs, review gaps, and get owner approval before publish. — [guides/derive-approve-product-site-copy.md](guides/derive-approve-product-site-copy.md)

## Scenarios

- `choose-content-type` — **Choose the right Docify content type** — Pick Concept (What is…), Guide (How to…), scenario, journey, tutorial, example, or reference from the reader goal. — [scenarios/choose-content-type.md](scenarios/choose-content-type.md)

## Examples

- `topic-cluster-frontmatter` — **Topic cluster link fields** — Show the minimum Concept/Guide front-matter fields that wire a What-is / How-to cluster. — [examples/topic-cluster-frontmatter.md](examples/topic-cluster-frontmatter.md)
- `product-site-copy-status` — **copyStatus lifecycle** — Show placeholder → derived → approved (or gap) before product-site publish. — [examples/product-site-copy-status.md](examples/product-site-copy-status.md)

## Glossary

- `docify` — **Docify** — x12i framework that turns explicitly authored product knowledge into a website and agent package. — [glossary/docify.md](glossary/docify.md)
- `search-json` — **SEARCH.json** — Deterministic local search index over all addressable knowledge items. — [glossary/search-json.md](glossary/search-json.md)

## Diagrams

- `docify-dual-audience` — **One library, two consumption surfaces** — Explicitly authored content becomes a human website and an agent knowledge package. — [diagrams/docify-dual-audience.md](diagrams/docify-dual-audience.md)
- `auth-flow` — **Authentication flow (PlantUML)** — Sequence showing client login and JWT return. — [diagrams/auth-flow.md](diagrams/auth-flow.md)

## Tutorials

_None authored yet._

## Use cases

- `orient-docify` — **Orient on x12i-docify** — Understand the dual-audience platform and where product libraries fit. — [use-cases/orient-docify.md](use-cases/orient-docify.md)
- `map-packages` — **Map the @x12i/docify-* packages** — Know which package owns schemas, theme, render, export, SDK, web, and screenshots. — [use-cases/map-packages.md](use-cases/map-packages.md)
- `wire-product-library` — **Wire a product docs library** — Add books, data/*.json, site-pages, and build scripts in another monorepo without forking theme or web. — [use-cases/wire-product-library.md](use-cases/wire-product-library.md)
- `ship-human-site` — **Ship the human web app** — Build and serve dist/web with roles, use cases, catalog, and chapter reader. — [use-cases/ship-human-site.md](use-cases/ship-human-site.md)
- `ship-agent-packs` — **Ship agent markdown and knowledge SDK** — Export MD packs, agent-manifest.json, and a product @…-docs package for npm i -D. — [use-cases/ship-agent-packs.md](use-cases/ship-agent-packs.md)
- `keep-one-design` — **Keep one design system** — Change product naming and content only — never fork theme or invent a competing palette. — [use-cases/keep-one-design.md](use-cases/keep-one-design.md)
