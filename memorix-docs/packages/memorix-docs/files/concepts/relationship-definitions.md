---
id: "relationship-definitions"
type: "concept"
title: "Relationship definitions"
summary: "A relationship definition is metadata describing allowed links — not a stored edge on a record."
problem: "Confusing definitions with instances breaks traversal expectations."
why: "Definitions make forward/inverse traversal predictable."
mentalModel: "Definition first; references second."
audiences: ["developers"]
related: ["relationship-references", "traversal"]
guideIds: ["define-traverse-relationship", "inspect-relationship-reference"]
exampleIds: ["relationship-def-and-ref"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Relationship definitions

## What is

A relationship definition is metadata describing allowed links — not a stored edge on a record.

## Problem

Confusing definitions with instances breaks traversal expectations.

## Why

Definitions make forward/inverse traversal predictable.

## Mental model

Definition first; references second.

## How it works

Definition first; references second.

## How to

- [`define-traverse-relationship`](../guides/define-traverse-relationship.md)
- [`inspect-relationship-reference`](../guides/inspect-relationship-reference.md)

## Examples

- [`relationship-def-and-ref`](../examples/relationship-def-and-ref.md)

## Related

- `relationship-references`
- `traversal`
