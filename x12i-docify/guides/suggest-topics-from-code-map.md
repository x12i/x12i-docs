---
id: suggest-topics-from-code-map
type: guide
title: Suggest topics from a code map
summary: Use optional Graphify extract + docify graphify suggest to draft candidate concepts — then author for real.
why: Code topology surfaces modules agents keep rediscovering, but only explicit authoring becomes product knowledge.
audiences: [developers]
confirmationRequired: true
invariants:
  - Graphify output is never merged into product GRAPH.json without explicit authoring
  - Suggestions stay drafts until validated and reviewed
prerequisites: []
verification:
  - GRAPH.json has provenance authored
  - Suggestions never appear as product truth without authoring
related: [code-map-vs-product-knowledge, author-a-topic-cluster, scaffold-concept]
conceptIds: [code-map-vs-product-knowledge, explicit-authoring]
exampleIds: [topic-cluster-frontmatter]
---

# Suggest topics from a code map

## How to

Use an optional external code map (Graphify) to **suggest** documentation topics, then author them explicitly so product knowledge stays trustworthy.

## Use this when

- A docs library lags an existing codebase
- `docify gaps` shows missing hubs for subsystems that already exist in source

## Do not use this when

- You want automated "publish docs from AST"

## Invariants

- Graphify (or any repo scanner) never becomes product publish truth
- Draft stubs require human/owner review before they replace authored concepts

## Steps

1. **Install (optional)** — `uv tool install graphifyy` then `docify graphify check`
2. **Extract** — `docify graphify extract` (or `graphify extract . --no-viz`) on scoped roots from `docify.config.json` → `graphify.roots`
3. **Suggest** — `docify graphify suggest` diffs god nodes vs authored concept/guide ids; use `--write` for placeholders under `concepts/.graphify-suggestions/` only
4. **Author** — promote real content via `docify scaffold` / data files; run `docify validate` and `docify gaps`
5. **Ship** — `docify build` emits authored `GRAPH.json` / `SEARCH.json`; do not ship monorepo `graphify-out/` in the knowledge package by default

## Verification

- `GRAPH.json` has `"provenance": "authored"`
- Suggestions never appear in agent-manifest as product truth
- Incomplete topic hubs shrink only after you write concepts/guides

## What is

- [`code-map-vs-product-knowledge`](../concepts/code-map-vs-product-knowledge.md)
- [`explicit-authoring`](../concepts/explicit-authoring.md)
