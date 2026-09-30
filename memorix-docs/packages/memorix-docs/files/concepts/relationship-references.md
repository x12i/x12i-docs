---
id: "relationship-references"
type: "concept"
title: "Stored relationship references"
summary: "Records store relationship references that point at targets under a definition."
problem: "Without stored refs, graphs cannot be rebuilt or verified."
why: "References are the durable facts; definitions are the schema."
mentalModel: "Record holds refs typed by definition id."
audiences: ["developers"]
prerequisites: ["relationship-definitions"]
related: ["resolved-unresolved"]
guideIds: ["inspect-relationship-reference"]
exampleIds: ["relationship-def-and-ref"]
packageVersion: "1.3.0"
updatedAt: "2026-08-12T19:00:41.550Z"
---
# Stored relationship references

## What is

Records store relationship references that point at targets under a definition.

## Problem

Without stored refs, graphs cannot be rebuilt or verified.

## Why

References are the durable facts; definitions are the schema.

## Mental model

Record holds refs typed by definition id.

## How it works

Record holds refs typed by definition id.

## How to

- [`inspect-relationship-reference`](../guides/inspect-relationship-reference.md)

## Examples

- [`relationship-def-and-ref`](../examples/relationship-def-and-ref.md)

## Related

- `resolved-unresolved`
