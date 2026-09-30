---
id: "bind-abstract-view"
type: "guide"
title: "Bind an abstract view to underlying content"
summary: "Configure abstract bindings so union/projection queries resolve."
why: "Abstracts without bindings return empty or wrong projections."
audiences: ["developers", "builders"]
related: ["abstracts-bindings", "people-union"]
conceptIds: ["abstracts-bindings", "people-union"]
exampleIds: ["people-abstract-query", "abstract-binding-config"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Bind an abstract view to underlying content

## How to

Configure abstract bindings so union/projection queries resolve.

## Why this path

Abstracts without bindings return empty or wrong projections.

## Use this when

- Adding or fixing an abstract such as People

## Steps

1. **Define the abstract object** — Abstract exists
2. **Bind source content types to the abstract** — Bindings listed
3. **Query the abstract and verify members** — Expected subjects appear

## Verification

- Abstract query returns bound members

## What is

- [`abstracts-bindings`](../concepts/abstracts-bindings.md)
- [`people-union`](../concepts/people-union.md)

## Examples

- [`people-abstract-query`](../examples/people-abstract-query.md)
- [`abstract-binding-config`](../examples/abstract-binding-config.md)
