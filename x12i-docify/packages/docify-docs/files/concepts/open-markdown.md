---
id: "open-markdown"
type: "concept"
title: "Open Markdown baseline"
summary: "Every knowledge item ships as readable Markdown plus indexes — the SDK is optional."
problem: "Knowledge trapped in generated JS or HTML blocks offline and agent workflows."
why: "Agents and humans must grep, read, and pack the same facts without executing code."
mentalModel: "INDEX.md, SEARCH.json, and GRAPH.json are the door; Markdown files are the rooms."
audiences: ["developers"]
related: ["explicit-authoring", "what-is-how-to-cluster", "code-map-vs-product-knowledge"]
next: ["guide-vs-scenario"]
guideIds: ["scaffold-concept"]
exampleIds: ["topic-cluster-frontmatter"]
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Open Markdown baseline

## What is

Every knowledge item ships as readable Markdown plus indexes — the SDK is optional.

## Problem

Knowledge trapped in generated JS or HTML blocks offline and agent workflows.

## Why

Agents and humans must grep, read, and pack the same facts without executing code.

## Mental model

INDEX.md, SEARCH.json, and GRAPH.json are the door; Markdown files are the rooms.

## How it works

emitOpenKnowledge writes concepts/, guides/, INDEX.md, SEARCH.json, GRAPH.json, GRAPH_REPORT.md, and packs/ from authored records.

## How to

- [`scaffold-concept`](../guides/scaffold-concept.md)

## Examples

- [`topic-cluster-frontmatter`](../examples/topic-cluster-frontmatter.md)

## Related

- `explicit-authoring`
- `what-is-how-to-cluster`
- `code-map-vs-product-knowledge`
