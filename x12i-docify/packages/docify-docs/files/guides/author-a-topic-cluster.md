---
id: "author-a-topic-cluster"
type: "guide"
title: "Author a What-is / How-to topic cluster"
summary: "Create Concept + Guide + Example and link them as one documented thing."
why: "Topic clusters are the Docify methodology for complete, tiered documentation."
audiences: ["developers", "builders"]
related: ["what-is-how-to-cluster", "scaffold-concept"]
conceptIds: ["what-is-how-to-cluster", "guide-vs-scenario"]
exampleIds: ["topic-cluster-frontmatter"]
invariants: ["Do not invent product truth; derive from authorized material"]
confirmationRequired: false
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Author a What-is / How-to topic cluster

## How to

Create Concept + Guide + Example and link them as one documented thing.

## Why this path

Topic clusters are the Docify methodology for complete, tiered documentation.

## Use this when

- Documenting any first-class product thing

## Do not use this when

- Only needing a glossary term (use glossary) or a pure API reference

## Invariants

- Do not invent product truth; derive from authorized material

## Steps

1. **Scaffold and fill a Concept (What is…) with tiers and guideIds/exampleIds stubs** — Concept record exists
2. **Scaffold and fill a Guide (How to…) with conceptIds pointing at the hub** — Guide linked both ways
3. **Add a verified example and attach its id on the concept and guide** — exampleIds resolve
4. **Run docify gaps and docify validate --strict-topics** — Cluster marked complete

## Verification

- docify gaps shows complete=yes for the concept
- INDEX lists Concept (What is…) and Guide (How to…) with Examples

## What is

- [`what-is-how-to-cluster`](../concepts/what-is-how-to-cluster.md)
- [`guide-vs-scenario`](../concepts/guide-vs-scenario.md)

## Examples

- [`topic-cluster-frontmatter`](../examples/topic-cluster-frontmatter.md)
