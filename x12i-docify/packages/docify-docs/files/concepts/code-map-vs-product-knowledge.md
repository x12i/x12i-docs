---
id: "code-map-vs-product-knowledge"
type: "concept"
title: "Code map vs product knowledge"
summary: "Authored GRAPH.json is product truth; optional Graphify code maps are an authoring sidecar only."
problem: "Collapsing repository topology into product docs invents incomplete or wrong explanations."
why: "Agents need a clear provenance boundary — published packages never auto-import inferred code edges."
mentalModel: "Product graph = declared concepts/guides/relationships. Code map = AST topology for authoring navigation."
audiences: ["developers", "builders"]
related: ["explicit-authoring", "open-markdown", "what-is-how-to-cluster"]
next: ["suggest-topics-from-code-map"]
guideIds: ["suggest-topics-from-code-map"]
exampleIds: ["topic-cluster-frontmatter"]
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Code map vs product knowledge

# Code map vs product knowledge

## What is

Authored `GRAPH.json` is product truth; optional Graphify (or similar) code maps are an **authoring sidecar** only.

## Problem

Collapsing repository topology into product docs invents incomplete or wrong explanations.

## Why

Agents need a clear provenance boundary. Published knowledge packages must not auto-import inferred code edges.

## Mental model

- **Product knowledge graph** — built by Docify from concepts, guides, `guideIds`, `related`, and `data/relationships.json` (`provenance: authored`).
- **Code map** — optional external tool (e.g. Graphify `graphify-out/`) for "how does source connect?" while writing docs.

## How it works

`docify build` / `emitOpenKnowledge` writes `GRAPH.json` + `GRAPH_REPORT.md` next to `SEARCH.json`. Optional `docify graphify *` shells out to the external Graphify CLI for extract/suggest drafts only.

## How to

- [`suggest-topics-from-code-map`](../guides/suggest-topics-from-code-map.md)

## Related

- `explicit-authoring`
- `open-markdown`
- `what-is-how-to-cluster`