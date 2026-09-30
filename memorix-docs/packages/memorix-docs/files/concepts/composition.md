---
id: "composition"
type: "concept"
title: "Same-subject composition"
summary: "Multiple content instances can belong to one subject when composition is explicit."
problem: "Callers otherwise assume one row per subject."
why: "Subjects accumulate history and alternate content types."
mentalModel: "Subject → composed bag of content instances."
audiences: ["developers", "builders"]
prerequisites: ["raw-records"]
related: ["people-union"]
guideIds: ["choose-access-method", "compose-subject-ui"]
exampleIds: ["raw-vs-composed"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Same-subject composition

## What is

Multiple content instances can belong to one subject when composition is explicit.

## Problem

Callers otherwise assume one row per subject.

## Why

Subjects accumulate history and alternate content types.

## Mental model

Subject → composed bag of content instances.

## How it works

Subject → composed bag of content instances.

## How to

- [`choose-access-method`](../guides/choose-access-method.md)
- [`compose-subject-ui`](../guides/compose-subject-ui.md)

## Examples

- [`raw-vs-composed`](../examples/raw-vs-composed.md)

## Related

- `people-union`
