---
id: "people-union"
type: "concept"
title: "People union"
summary: "People combines employees and contractors through explicit bindings."
problem: "UIs need one people list without merging tables by hand."
why: "Abstract projection preserves concrete types while enabling combined reads."
mentalModel: "employees ∪ contractors → People."
audiences: ["developers", "builders"]
prerequisites: ["abstracts-bindings"]
related: ["composition"]
guideIds: ["choose-access-method", "query-people-abstract", "bind-abstract-view"]
exampleIds: ["people-abstract-query"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# People union

## What is

People combines employees and contractors through explicit bindings.

## Problem

UIs need one people list without merging tables by hand.

## Why

Abstract projection preserves concrete types while enabling combined reads.

## Mental model

employees ∪ contractors → People.

## How it works

employees ∪ contractors → People.

## How to

- [`choose-access-method`](../guides/choose-access-method.md)
- [`query-people-abstract`](../guides/query-people-abstract.md)
- [`bind-abstract-view`](../guides/bind-abstract-view.md)

## Examples

- [`people-abstract-query`](../examples/people-abstract-query.md)

## Related

- `composition`
