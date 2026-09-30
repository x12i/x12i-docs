---
id: "scaffold-concept"
type: "guide"
title: "Scaffold a concept page"
summary: "Create a validated What-is concept with problem, why, and mental model."
why: "Concepts without why become unusable glossary stubs."
audiences: ["developers", "builders"]
related: ["explicit-authoring", "what-is-how-to-cluster"]
conceptIds: ["explicit-authoring", "what-is-how-to-cluster"]
exampleIds: ["topic-cluster-frontmatter"]
invariants: ["Docify does not invent the concept from source code"]
confirmationRequired: false
packageVersion: "1.7.0"
updatedAt: "2026-08-05T09:51:16.933Z"
---
# Scaffold a concept page

## How to

Create a validated What-is concept with problem, why, and mental model.

## Why this path

Concepts without why become unusable glossary stubs.

## Use this when

- Documenting a product idea that needs explanation first

## Do not use this when

- Writing a step-by-step production procedure alone (also author a How-to guide)

## Invariants

- Docify does not invent the concept from source code

## Steps

1. **Run docify scaffold concept <id>** — Markdown file under concepts/
2. **Fill summary, problem, why, mental model, guideIds, exampleIds** — Human-understanding fields and cluster links present
3. **Run docify validate and docify gaps** — Validation passes; cluster gaps visible

## Verification

- Concept appears in INDEX.md after build

## What is

- [`explicit-authoring`](../concepts/explicit-authoring.md)
- [`what-is-how-to-cluster`](../concepts/what-is-how-to-cluster.md)

## Examples

- [`topic-cluster-frontmatter`](../examples/topic-cluster-frontmatter.md)
